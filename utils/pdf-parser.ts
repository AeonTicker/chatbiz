// src/utils/pdf-parser.ts
// parser solution https://gitlab.com/autokent/pdf-parse/-/issues/24#note_2118726846
export const extractPdfText = async (file: File): Promise<string> => {
  try {
    console.log("📌 extractPdfText: Starting PDF extraction.");

    // Read the file as an ArrayBuffer.
    const arrayBuffer = await file.arrayBuffer();
    console.log("📌 extractPdfText: ArrayBuffer byte length:", arrayBuffer.byteLength);

    // Convert the ArrayBuffer to a Node.js Buffer.
    const pdfBuffer = Buffer.from(arrayBuffer);
    console.log("📌 extractPdfText: Buffer length:", pdfBuffer.length);

    // Dynamically import pdf-parse to avoid static bundler issues.
    const { default: pdf } = await import("pdf-parse");
    console.log("📌 extractPdfText: pdf-parse imported successfully.");

    // Process the PDF buffer.
    const pdfData = await pdf(pdfBuffer);
    console.log("📌 extractPdfText: Full pdfData:", pdfData);

    // Use a type assertion to extend the result with an optional pageData property.
    const extendedResult = pdfData as { text: string; pageData?: string[] };

    // Ensure that extracted text is available either in `text` or in `pageData`.
    if (!extendedResult || (!extendedResult.text && !extendedResult.pageData)) {
      console.warn("⚠️ extractPdfText: No text extracted from the PDF.");
      return "";
    }

    // Use the text if available; otherwise, join the pageData array.
    const extractedText =
      extendedResult.text ||
      (extendedResult.pageData ? extendedResult.pageData.join("\n") : "");

    console.log("📌 extractPdfText: Extracted text snippet:", extractedText.substring(0, 100));
    return extractedText;
  } catch (error) {
    console.error("🚨 Error in extractPdfText:", error);
    throw error;
  }
};
