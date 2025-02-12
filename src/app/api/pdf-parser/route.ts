// src/app/api/pdf-parser/route.ts
import { NextResponse } from 'next/server';
import { extractPdfText } from '@/utils/pdf-parser';

export const runtime = 'nodejs';

console.log("📌 API Route Loaded: /api/pdf-parser");

export async function GET() {
  console.log("GET request to /api/pdf-parser");
  return NextResponse.json({ message: 'GET method is active for PDF Parser API' });
}

export async function POST(req: Request) {
  console.log("📌 POST request received at /api/pdf-parser");

  try {
    // Parse form data and extract the file
    const formData = await req.formData();
    const file = formData.get('file');

    // Validate file presence and type
    if (!file || !(file instanceof File)) {
      console.error("🚨 No valid file uploaded");
      return NextResponse.json({ error: 'No valid file uploaded' }, { status: 400 });
    }
    
    console.log(`📌 Received file: ${file.name}`);
    
    // Optional: validate file type (if you expect only PDFs)
    if (file.type !== 'application/pdf') {
      console.warn("🚨 Uploaded file is not a PDF");
      return NextResponse.json({ error: 'Uploaded file is not a PDF' }, { status: 400 });
    }

    // Extract PDF text using the utility function
    const text = await extractPdfText(file);

    console.log("✅ PDF processed successfully");
    return NextResponse.json({ text });
  } catch (error) {
    console.error("🚨 PDF Processing Error:", error);
    return NextResponse.json({ error: 'Failed to process PDF' }, { status: 500 });
  }
}
