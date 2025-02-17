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

    // Define the array of 5 analysis questions.
const questions = [
  "Summarize the paper in one sentence for a secondary school student level.",
  "What is the main finding of the paper?",
  "What are the limitations of the study?",
  "What future research directions does the paper suggest?",
  "How does this paper compare to previous work in the field?"
];

const analysisResults = [];

// For each question, compute its own embedding and select context.
for (let i = 0; i < questions.length; i++) {
  const question = questions[i];
  
  // Compute the embedding for this specific question.
  const questionEmbedding = await embedChunk(question);
  
  // Compute cosine similarity between the question and each chunk.
  const scoredChunksForQuestion = chunks.map((chunk, idx) => ({
    chunk,
    score: cosineSimilarity(questionEmbedding, chunkEmbeddings[idx]),
    tokens: approximateTokenCount(chunk)
  }));
  // Sort by descending similarity score.
  scoredChunksForQuestion.sort((a, b) => b.score - a.score);
  
  // Select the top chunks for this question until the token limit is reached.
  let selectedContextForQuestion = "";
  let totalTokensForQuestion = 0;
  for (const { chunk, tokens } of scoredChunksForQuestion) {
    if (totalTokensForQuestion + tokens <= MAX_CONTEXT_TOKENS) {
      selectedContextForQuestion += chunk + "\n\n";
      totalTokensForQuestion += tokens;
    }
  }
  selectedContextForQuestion = selectedContextForQuestion.trim();
  console.log(`For question ${i+1}, selected context (${totalTokensForQuestion} tokens) from ${scoredChunksForQuestion.length} chunks.`);
  
  // Build the prompt for the LLM.
  const messages = [
    {
      role: "system",
      content:
        "You are a helpful assistant. Provide a one-sentence answer to the following question based on the provided context."
    },
    {
      role: "user",
      content: `${question}\n\n${selectedContextForQuestion}`
    }
  ];
  console.log(`Calling HuggingFace API for question ${i+1} with prompt length:`, JSON.stringify(messages).length);
  
  // Call the LLM for this question.
  const chatCompletion = await client.chatCompletion({
    model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
    messages,
    max_tokens: 3000
  });
  
  const responseMessage = chatCompletion.choices?.[0]?.message?.content;
  if (!responseMessage) {
    console.error(`No response returned for question ${i + 1}`, chatCompletion);
    continue;
  }
  
  // Clean up the response.
  const cleanedResponse = responseMessage
    .replace(/<\s*think\s*>[\s\S]*?<\/\s*think\s*>/gi, "")
    .replace(/[\s\S]*<\/\s*think\s*>/gi, "")
    .trim();
  console.log(`Received cleaned response for question ${i + 1}:`, cleanedResponse);
  
  // Save the analysis answer using our dedicated utility and get the analysis id.
  const analysisId = await saveAnswer(documentId, i + 1, question, cleanedResponse);
  console.log(`Analysis answer saved with ID ${analysisId} for question ${i + 1}`);
  
  analysisResults.push({
    question,
    answer: cleanedResponse,
    analysisId
  });
  }
  

return NextResponse.json({
  responses: analysisResults, // an array of { question, answer, analysisId, usedTokens } objects
  chunkCount: chunks.length,
});
} catch (error) {
  console.error("Error during analysis:", error);
  return NextResponse.json(
    { error: "An error occurred during the analysis process." },
    { status: 500 }
  );
}
}