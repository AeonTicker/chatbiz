// src/app/api/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";
import { shouldChunk, chunkText } from "@/utils/chunking";
import { embedChunk } from "@/utils/embedding";
import { cosineSimilarity } from "@/utils/similarity";
import { saveChunks } from "@/utils/supabase-chunks";
import { saveAnswer } from "@/utils/supabase-answers";

// Use the HuggingFace API key from environment variables.
const hfApiKey = process.env.HUGGINGFACE_API_KEY;
if (!hfApiKey) {
  throw new Error("HuggingFace API key is not defined in environment variables.");
}
const client = new HfInference(hfApiKey);

// Approximate token count (assumes ~4 characters per token)
const approximateTokenCount = (text: string): number => Math.ceil(text.length / 4);

// Maximum tokens for the LLM context prompt.
const MAX_CONTEXT_TOKENS = 10000;

export async function POST(request: NextRequest) {
  try {
    // Parse the incoming JSON payload.
    const { documentId, content } = await request.json();
    if (!documentId || !content) {
      return NextResponse.json(
        { error: "Both documentId and content are required for analysis." },
        { status: 400 }
      );
    }

    // STEP 1: Chunk the document if needed.
    let chunks: string[] = [content];
    if (shouldChunk(content)) {
      chunks = chunkText(content);
      console.log(`Document was chunked into ${chunks.length} pieces.`);
    } else {
      console.log("Document does not need chunking.");
    }

    // STEP 2: Embed each chunk.
    const chunkEmbeddings: number[][] = [];
    for (const chunk of chunks) {
      const vector = await embedChunk(chunk);
      chunkEmbeddings.push(vector);
    }

    // STEP 3: Save chunks and embeddings to Supabase.
    await saveChunks(documentId, chunks, chunkEmbeddings);
    console.log("Chunks and embeddings saved to Supabase.");

    // STEP 4: Embed a fixed query representing our analysis goal.
    const queryText = "Summarize the paper in one sentence for a college student level.";
    const queryEmbedding = await embedChunk(queryText);

    // STEP 5: Compute cosine similarity between the query and each chunk.
    const scoredChunks = chunks.map((chunk, idx) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunkEmbeddings[idx]),
      tokens: approximateTokenCount(chunk)
    }));
    // Sort chunks by descending similarity score.
    scoredChunks.sort((a, b) => b.score - a.score);

    // STEP 6: Select the top chunks until we reach our token limit.
    let selectedContext = "";
    let totalTokens = 0;
    for (const { chunk, tokens } of scoredChunks) {
      if (totalTokens + tokens <= MAX_CONTEXT_TOKENS) {
        selectedContext += chunk + "\n\n";
        totalTokens += tokens;
      }
    }
    selectedContext = selectedContext.trim();
    console.log(`Selected context (${totalTokens} tokens) from ${scoredChunks.length} chunks.`);

    // STEP 7: Build the prompt for the LLM.
    const messages = [
      {
        role: "system",
        content:
          "You are a helpful assistant. Provide a one-sentence summary of the following text, aimed at a secondary school student level. The format should be 'Summary: (replace with one sentence summarized text)'"
      },
      {
        role: "user",
        content: selectedContext
      }
    ];
    console.log("Calling HuggingFace API with messages:", JSON.stringify(messages).length);

    // STEP 8: Call the LLM using HuggingFace chatCompletion.
    const chatCompletion = await client.chatCompletion({
      model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
      messages,
    // max_tokens: 3000
    });

    const responseMessage = chatCompletion.choices?.[0]?.message?.content;
    if (!responseMessage) {
      console.error("No response message returned from HuggingFace API", chatCompletion);
      return NextResponse.json(
        { error: "No response from HuggingFace API." },
        { status: 500 }
      );
    }

    // STEP 9: Clean up the response (e.g., remove any unwanted tags).
    const cleanedResponse = responseMessage
    .replace(/<\s*think\s*>[\s\S]*?<\/\s*think\s*>/gi, '') // Remove <think>...</think> blocks
    .replace(/[\s\S]*<\/\s*think\s*>/gi, '') // Remove everything before a closing </think>
    .trim();

console.log("Received cleaned response:", cleanedResponse);

// Save the analysis answer using our dedicated utility and retrieve the analysis id.
const analysisId = await saveAnswer(documentId, queryText, cleanedResponse);
console.log("Analysis answer saved to Supabase with analysis ID:", analysisId);

// Return the analysis result along with metadata.
return NextResponse.json({
  response: cleanedResponse,
  chunkCount: chunks.length,
  usedTokens: totalTokens,
  analysisId
});


  } catch (error: any) {
    console.error("Error in analyze route:", error);
    return NextResponse.json(
      { error: error.message || "Analysis failed." },
      { status: 500 }
    );
  }
}

