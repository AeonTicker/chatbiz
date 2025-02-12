'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';

const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setErrorMessage(null); // Clear previous errors when selecting a new file
  };

  // Upload the PDF to Supabase and then send it to the API for text extraction
  const handleUpload = async () => {
    if (!file) {
      setErrorMessage('Please select a PDF file to upload.');
      return;
    }

    setUploading(true);
    setErrorMessage(null);

    try {
      // Sanitize file name to avoid issues with special characters
      const sanitizedFileName = file.name.replace(/\s+/g, '_');

      // Step 1: Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('pdf-uploads')
        .upload(`uploads/${Date.now()}_${sanitizedFileName}`, file);

      if (error) {
        throw new Error(`Failed to upload file: ${error.message}`);
      }

      console.log('File uploaded successfully:', data);

      // Step 2: Send file to `/api/pdfparser` for text extraction
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/pdf-parser', {
        method: 'POST',
        body: formData,
        headers: {
            'Accept': 'application/json'
          }
      });

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      setExtractedText(result.text);

      // Step 3: Store extracted text in Supabase
      const { error: dbError } = await supabase
        .from('documents')
        .insert([{ file_name: file.name, content: result.text }]);

      if (dbError) {
        throw new Error(`Failed to save document metadata: ${dbError.message}`);
      }

      console.log('Document saved in database.');
    } catch (error: any) {
      setErrorMessage(error.message || 'An unexpected error occurred.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-lg shadow-md">
      <h1 className="text-xl font-bold mb-4">Upload and Analyze PDF</h1>

      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="mb-4"
      />

      {file && <p className="text-sm text-gray-600 mb-2">Selected File: {file.name}</p>}

      <button
        onClick={handleUpload}
        disabled={uploading}
        className={`px-4 py-2 rounded-lg text-white ${
          uploading ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'
        }`}
      >
        {uploading ? 'Uploading...' : 'Upload and Analyze'}
      </button>

      {errorMessage && <p className="text-red-500 mt-4">{errorMessage}</p>}

      {extractedText && (
        <div className="mt-6 p-4 bg-gray-100 rounded">
          <h2 className="text-lg font-semibold mb-2">Extracted Text:</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{extractedText.slice(0, 100)}</p>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
