'use client';

import React, { useState } from 'react';
import { createClient } from "@/utils/supabase/client"; // ✅ Correct import
import { useRouter } from "next/navigation"; // ✅ Import router



const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  interface AnalysisResult {
    header: string;
    responses: { question: string; answer: string; analysisId: string }[];
  }
  
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  // const [customPrompt, setCustomPrompt] = useState<string>("");

  // Add at the top with your other state hooks:
  const [documentId, setDocumentId] = useState<string | null>(null);

  const router = useRouter(); // ✅ Initialize router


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
    const supabase = createClient();

      // ✅ Check if the user is authenticated
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData?.user) {
        router.push("/auth/callback"); // ✅ Redirect to homepage if not logged in
        return;
  }  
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
      const supabase = createClient(); // ✅ Ensure Supabase client is initialized

      const { data, error } = await supabase.storage
        .from("pdf-uploads")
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
      const { data: documentData, error: documentError } = await supabase
        .from('documents')
        .insert([{ file_name: file.name, content: result.text, user_id: userData.user.id }])
        .select('id'); // specify the uuid column, or use .select() to return all columns

      if (documentError) {
        throw new Error(`Failed to save document metadata: ${documentError.message}`);
      }
      
      setDocumentId(documentData[0].id);
      console.log('Document saved in database.');
    } catch (error: unknown) {
      setErrorMessage((error as Error).message || 'An unexpected error occurred.');
    } finally {
      setUploading(false);
    }
  };

  // Analyze the extracted text using the analysis API route
  const handleAnalyze = async () => {
    const supabase = createClient(); // Initialize Supabase client
    
    // ✅ Check if the user is authenticated
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      router.push("/auth/callback"); // ✅ Redirect to homepage if not logged in
      return;
    }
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
          documentId,
          content: extractedText,
          // customPrompt: customPrompt
        })
      });
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      // Build an object containing the header and responses array.
      const finalAnalysis = {
        header: `Chunk Count: ${result.chunkCount}, Selected Tokens from top Chunks: ${result.usedTokens}`,
        responses: result.responses
      };
      setAnalysis(finalAnalysis);
      console.log('Analysis result:', finalAnalysis);

    
    } catch (error) {
      const err = error as Error;  // Explicitly tell TypeScript it's an Error object
      setErrorMessage(err.message || "An unexpected error occurred during analysis."); 
    } finally {
      setAnalyzing(false);
    }
  };

  return (

 <div className="flex flex-col items-center justify-start min-h-[50vh] bg-white text-gray-900 px-6 pb-16 pt-8 sm:pt-0" >
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-gray-900">Analyze your scientific paper</h1>
 </div>
  
      {/* File Drop Zone */}
      <label
        htmlFor="file-upload"
        className="mt-8 w-full max-w-xl border-2 border-dashed border-blue-300 rounded-lg bg-blue-50 p-8 flex flex-col items-center cursor-pointer hover:bg-blue-100 transition"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-12 h-12 text-blue-500"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M12 3.75a.75.75 0 0 1 .75.75v7.25h2.5a.75.75 0 0 1 .53 1.28l-4 4a.75.75 0 0 1-1.06 0l-4-4a.75.75 0 0 1 .53-1.28h2.5V4.5a.75.75 0 0 1 .75-.75Zm-7.5 14a.75.75 0 0 0 0 1.5h15a.75.75 0 0 0 0-1.5H4.5Z"
            clipRule="evenodd"
          />
        </svg>
        <p className="mt-4 text-lg font-semibold text-gray-700">Upload your document here</p>
        <p className="text-sm text-gray-500">Support for PDF files</p>
        <input
          id="file-upload"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
  
      {/* Selected File Preview */}
      {file && (
        <p className="mt-4 text-sm text-gray-700">
          Selected File: <span className="font-semibold">{file.name}</span>
        </p>
      )}
  
      {/* Upload Button */}
    <button
    onClick={handleUpload}
    disabled={uploading}


    className={`mt-6 px-6 py-3 text-lg font-semibold text-white rounded-md shadow-md ${
        uploading
        ? "bg-gray-400"
        : extractedText
        ? "bg-gradient-to-r from-green-300 to-blue-400 transition-all duration-200 opacity-60"
        : "bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-200"
      }`}
    >
    {uploading ? "Uploading..." : "Upload and Read Text"}
    </button>

    {/* Error Message */}
    {errorMessage && <p className="mt-4 text-red-500">{errorMessage}</p>}

    {/* Show message when extractedText is empty */}
    {extractedText === "" && !errorMessage && (
      <p className="mt-4 text-red-500">Error: no selectable text found</p>
    )}

    {/* Success Message */}
    {extractedText && !errorMessage && (
    <p className="mt-4 text-green-500">Upload Successful</p>
    )}

    {/* Extracted Text Preview */}
    {extractedText && (
    <div className="mt-6 p-4 rounded-lg bg-gray-50 rounded-lg max-w-2xl w-full">
        <h2 className="text-lg font-semibold mb-2">Extracted Text Preview:</h2>
        <p className="text-sm text-gray-700 whitespace-pre-wrap">
        {extractedText.slice(0, 100)} [...]
        </p>
    </div>
    )}

  
      {/* Analyze Button */}
      {extractedText && (
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className={`mt-10 px-6 py-3 text-lg text-white font-semibold rounded-lg shadow-md mb-4 ${
            analyzing
            ? "bg-gray-400"
            : "bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-200 hover:shadow-lg"
          }`}

  
 
        >
          {analyzing ? "Analyzing..." : "Analyze Document"}
        </button>
      )}
  
{/* Analysis Result */}
{analysis && analysis.responses && (
  <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg max-w-2xl">
    <h2 className="text-lg font-semibold mb-2">Analysis Results:</h2>
    {/* Display the header info */}
    <p className="mb-4 text-sm text-gray-700">{analysis.header}</p>
    {analysis.responses.map((item, index) => (
      <div key={index} className="mb-4">
        <p className="text-sm text-gray-700">
          <strong>Question {index + 1}:</strong> {item.question}
        </p>
        <p className="text-sm text-gray-700">
          <strong>Answer:</strong> {item.answer}
        </p>
        <p className="text-xs text-gray-500">
          <strong>Analysis ID:</strong> {item.analysisId}
        </p>
      </div>
    ))}
  </div>
)}

</div>
);
}
export default UploadPage;
