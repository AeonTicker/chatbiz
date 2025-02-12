'use client';

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';


const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>("");

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setErrorMessage(null);
    setExtractedText(null);
    setAnalysis(null);
  };

  // Upload the PDF to Supabase Storage and extract text via the API
  const handleUpload = async () => {
    if (!file) {
      setErrorMessage('Please select a PDF file to upload.');
      return;
    }
    setUploading(true);
    setErrorMessage(null);
    try {
      // Sanitize file name
      const sanitizedFileName = file.name.replace(/\s+/g, '_');

      // Step 1: Upload file to Supabase Storage
      const { data, error } = await supabase.storage
        .from('pdf-uploads')
        .upload(`uploads/${Date.now()}_${sanitizedFileName}`, file);
      if (error) {
        throw new Error(`Failed to upload file: ${error.message}`);
      }
      console.log('File uploaded successfully:', data);

      // Step 2: Send file to `/api/pdf-parser` for text extraction
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/pdf-parser', {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }
      setExtractedText(result.text);
      console.log('Extracted text:', result.text);

      // Step 3: Save extracted text in Supabase (documents table)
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

  // Analyze the extracted text using the analysis API route
  const handleAnalyze = async () => {
    if (!extractedText) {
      setErrorMessage('No extracted text available for analysis.');
      return;
    }
    setAnalyzing(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: extractedText,
          customPrompt: customPrompt
        })
      });
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }
      setAnalysis(result.response);
      console.log('Analysis result:', result.response);
    } catch (error: any) {
      setErrorMessage(error.message || 'Analysis failed.');
    } finally {
      setAnalyzing(false);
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
      {file && (
        <p className="text-sm text-gray-600 mb-2">Selected File: {file.name}</p>
      )}
      <button
        onClick={handleUpload}
        disabled={uploading}
        className={`px-4 py-2 rounded-lg text-white ${
          uploading ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'
        }`}
      >
        {uploading ? 'Uploading...' : 'Upload and Extract Text'}
      </button>
      {errorMessage && <p className="text-red-500 mt-4">{errorMessage}</p>}
      {extractedText && (
        <div className="mt-6 p-4 bg-gray-100 rounded">
          <h2 className="text-lg font-semibold mb-2">Extracted Text Preview:</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {extractedText.slice(0, 100)}...
          </p>
        </div>
      )}
      {extractedText && (
        <>

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className={`mt-4 px-4 py-2 rounded-lg text-white ${
              analyzing ? 'bg-gray-400' : 'bg-purple-500 hover:bg-purple-600'
            }`}
          >
            {analyzing ? 'Analyzing...' : 'Analyze Document'}
          </button>
        </>
      )}
      {analysis && (
        <div className="mt-6 p-4 bg-gray-100 rounded">
          <h2 className="text-lg font-semibold mb-2">Analysis Result:</h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{analysis}</p>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
