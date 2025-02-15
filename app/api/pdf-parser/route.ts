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
    const formData = await req.formData();
    console.log("✅ Form data parsed", [...formData.entries()]);
    
    const file = formData.get('file');

    if (!file || typeof (file as any).arrayBuffer !== 'function') {
      console.error("🚨 No valid file uploaded");
      return NextResponse.json({ error: 'No valid file uploaded' }, { status: 400 });
    }

    const fileName = (file as File).name || 'unknown.pdf';
    console.log(`📌 Received file: ${fileName}`);

    if ((file as File).type && (file as File).type !== 'application/pdf') {
      console.warn("🚨 Uploaded file is not a PDF");
      return NextResponse.json({ error: 'Uploaded file is not a PDF' }, { status: 400 });
    }

    // (F) Extract PDF text using the utility function
    console.log("📌 Calling extractPdfText...");
    const text = await extractPdfText(file as File);
    console.log("✅ PDF processed successfully");


    console.log("✅ PDF processed successfully");
    return NextResponse.json({ text });
  } catch (error) {
    console.error("🚨 PDF Processing Error:", error);
    return NextResponse.json({ error: 'Failed to process PDF' }, { status: 500 });
  }
}
