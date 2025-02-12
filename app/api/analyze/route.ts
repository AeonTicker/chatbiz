// src/app/api/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";

// Use the HuggingFace API key from your environment variables.
const hfApiKey = process.env.HUGGINGFACE_API_KEY;
if (!hfApiKey) {
  throw new Error("HuggingFace API key is not defined in environment variables.");
}
const client = new HfInference(hfApiKey);

/**
 * POST /api/analyze
 *
 * Expects a JSON payload with:
 *   - content: string (the extracted text from the document)
 *
 * The prompt instructs the model to return a summary of the paper in one sentence for a college student.
 */
export async function POST(request: NextRequest) {
  try {
    // Parse the incoming JSON payload.
    const { content } = await request.json();
    if (!content) {
      return NextResponse.json(
        { error: "Content is required for analysis." },
        { status: 400 }
      );
    }

    // Prepare the messages using only the default prompt.
    const messages = [
      {
        role: "system",
        content:
          "You are a helpful assistant. Reply with a summary of this paper content in one sentence, for a college student level:",
      },
      {
        role: "user",
        content: content,
      },
    ];

    console.log("📌 Calling HuggingFace API with messages:", messages);

    // Call the HuggingFace chatCompletion method.
    const chatCompletion = await client.chatCompletion({
      model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
      messages,
      max_tokens: 10000, // Adjust as needed.
    });

    const responseMessage = chatCompletion.choices?.[0]?.message?.content;
    if (!responseMessage) {
      console.error("No response message returned from HuggingFace API", chatCompletion);
      return NextResponse.json(
        { error: "No response from HuggingFace API." },
        { status: 500 }
      );
    }

    // Clean up the response by removing any <think> tags.
    const cleanedResponse = responseMessage
    .replace(/[\s\S]*?<\/think>/i, "")
    .trim();
    console.log("📌 Received cleaned response:", cleanedResponse);

    // Return the cleaned response.
    return NextResponse.json({ response: cleanedResponse });
  } catch (error: any) {
    console.error("🚨 Error calling HuggingFace API:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process request." },
      { status: 500 }
    );
  }
}
