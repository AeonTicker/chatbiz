import { NextRequest, NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";

// Initialize the HuggingFace client with your API key
const client = new HfInference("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");

export async function POST(request: NextRequest) {
  try {
    // Parse the incoming JSON from the client
    const { corpName, corpDescription, customPrompt } = await request.json();

    // Prepare the messages for the HuggingFace API
    const messages = [
      {
        role: "system",
        content: customPrompt || "You are a helpful assistant. Reply with 5 potential competitors for this company.",
      },
      {
        role: "user",
        content: `Company Name: ${corpName}\nDescription: ${corpDescription}`,
      },
    ];

    // Call the HuggingFace chatCompletion method
    const chatCompletion = await client.chatCompletion({
      model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
      messages,
      max_tokens: 10000, // Limit the response length
    });

    const responseMessage: string | undefined = chatCompletion.choices[0]?.message?.content;

    // Remove <think> tags if they exist
    const cleanedResponse: string | undefined = responseMessage ? responseMessage.replace(/<think>[\s\S]*?<\/think>/g, "").trim() : undefined;

    // Return the response to the frontend
    return NextResponse.json({ response: cleanedResponse });
  } catch (error) {
    console.error("Error calling HuggingFace API:", error);
    return NextResponse.json({ error: "Failed to process request." }, { status: 500 });
  }
}
