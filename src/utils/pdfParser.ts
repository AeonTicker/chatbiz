import pdf from 'pdf-parse';

export const extractPdfText = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdfData = await pdf(Buffer.from(arrayBuffer));
  return pdfData.text;
};
