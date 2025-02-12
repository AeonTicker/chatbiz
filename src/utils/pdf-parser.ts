// src/utils/pdf-parser.ts
import pdf from 'pdf-parse';

export const extractPdfText = async (file: File): Promise<string> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    const pdfData = await pdf(pdfBuffer);
    return pdfData.text;
  } catch (error) {
    console.error("Error in extractPdfText:", error);
    throw new Error('Error extracting PDF text');
  }
};

