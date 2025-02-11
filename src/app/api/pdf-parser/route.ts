import { NextResponse } from 'next/server';
import pdf from 'pdf-parse';

// ✅ Ensure this runs in a server environment
export const runtime = 'nodejs';

// ✅ Debugging logs
console.log("📌 API Route Loaded: /api/pdf-parser");

export async function POST(req: Request) {
  console.log("📌 POST request received at /api/pdf-parser");

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      console.log("🚨 No file received");
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    console.log(`📌 Received file: ${file.name}`);

    const arrayBuffer = await file.arrayBuffer();
    const pdfText = await pdf(Buffer.from(arrayBuffer));

    console.log("✅ PDF processed successfully");

    return NextResponse.json({ text: pdfText.text });
  } catch (error) {
    console.error("🚨 PDF Processing Error:", error);
    return NextResponse.json({ error: 'Failed to process PDF' }, { status: 500 });
  }
}
