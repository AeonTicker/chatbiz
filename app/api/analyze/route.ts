// src/app/api/analyze/route.ts
import { NextRequest, NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";
import { shouldChunk, chunkText } from "@/utils/chunking";
import { embedChunk } from "@/utils/embedding";
import { cosineSimilarity } from "@/utils/similarity";
import { saveChunks } from "@/utils/supabase-chunks";
import { saveAnswer } from "@/utils/supabase-answers";
import { createClient } from "@/utils/supabase/server"; // ✅ Ensure correct import
import { saveReport } from "@/utils/supabase-report";

export const dynamic = "force-dynamic"; // ✅ Prevents Next.js from pre-rendering this route at build time

// Use the HuggingFace API key from environment variables.
const getHfClient = (): HfInference => {
  const hfApiKey = process.env.HUGGINGFACE_API_KEY;
  if (!hfApiKey) {
    throw new Error("HuggingFace API key is not defined in environment variables.");
  }
  return new HfInference(hfApiKey);
};

console.log("HuggingFace API Key:", process.env.HUGGINGFACE_API_KEY ? "Loaded" : "Missing");


// Approximate token count (assumes ~4 characters per token)
const approximateTokenCount = (text: string): number => Math.ceil(text.length / 4);

// Maximum tokens for the LLM context prompt.
const MAX_CONTEXT_TOKENS = 10000;

export async function POST(request: NextRequest) {
    const hfClient = getHfClient(); // ✅ runtime initialization
    // ✅ Initialize Supabase
    const supabase = await createClient();

    // ✅ Get authenticated user
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    console.log("Authenticated User:", user);
  
    if (error || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

        // ✅ Ensure user has email
    if (!user?.email) {
      return NextResponse.json({ error: "User email is required" }, { status: 400 });
    }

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
  "How viable is the intellectual property (IP) for this technology? Assess its patentability, the freedom-to-operate given existing IP, and the overall strength and protectability of the IP.",
  "What is the market potential of this technology? Please estimate the addressable market size and growth, discuss its competitive advantage, and explain how it meets a pressing customer need.",
//  "How well does this technology align with the institution's goals? Evaluate its mission fit and its potential impact on sustainability, health, equity, or other priority areas.",
  "What is the scalability and commercial feasibility of this technology? Consider its potential for mass production, the cost and complexity of development, and any regulatory challenges it might face.",
  "How does this technology differentiate itself from competitors? Analyze its technical superiority, barriers to entry, and whether it has platform potential for multiple applications.",
  "What are the development risks and associated costs for this technology? Discuss the likelihood of technical failure, the estimated funding required, and the expected time to market.",
  "How capable is the research team behind this technology? Evaluate the team's expertise, commitment, and the availability of external advisors or industry partners.",
  "What is the potential for partnerships in bringing this technology to market? Identify possible licensees, industry collaborators, or investors, and explain why the technology is attractive to them.",
  "What is the societal and environmental impact of this technology? Assess its ability to solve critical societal challenges and its environmental footprint regarding sustainable innovation.",
//  "What is the revenue and licensing potential of this technology? Estimate its potential to generate recurring revenue through licensing or spin-offs and the overall strength of its IP portfolio.",
//  "What regulatory and ethical challenges could impact the commercialization of this technology? Evaluate the current regulatory landscape and discuss how the technology adheres to ethical standards and access.",
];


const analysisResults: Array<{
  question: string;
  answer: string;
  analysisId: string;
  user_id: string; // ✅ Include user_id in each response
}> = [];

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
  const MAX_RETRIES = 3;
  const timeout = 60000; // 1 minute
  let responseMessage: string | undefined;
  
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`Attempt ${attempt}: Waiting up to ${timeout / 1000}s for Hugging Face response...`);
  
      const chatCompletion = await hfClient.chatCompletion({
        model: "deepseek-ai/DeepSeek-R1-Distill-Qwen-32B",
        messages,
        max_tokens: 10500,
        timeout

      });
  
      responseMessage = chatCompletion.choices?.[0]?.message?.content;
  
      if (responseMessage) break; // Successfully got a response, exit retry loop
  
    } catch (error) {
      console.warn(`Attempt ${attempt} failed:`, error);
      if (attempt === MAX_RETRIES) {
        throw new Error(`Hugging Face API failed after ${MAX_RETRIES} attempts.`);
      }
      // Exponential back-off before retrying
      await new Promise((res) => setTimeout(res, 1000 * 2 ** (attempt - 1)));
    }
  }
  
  if (!responseMessage) {
    console.error(`No response after ${MAX_RETRIES} retries.`);
    continue;
  }
  
  
// Clean up the response.
const cleanedResponse = responseMessage
  .replace(/<\s*think\s*>[\s\S]*?<\/\s*think\s*>/gi, "") // Remove <think> tags
  .replace(/[\s\S]*<\/\s*think\s*>/gi, "") // Remove stray </think>
  .replace(/.*?(?=\bAnswer:\b)/s, "") // Remove anything before "Answer:"
  .replace(/\bAnswer:\s*/i, "") // Remove the "Answer:" label itself
  .trim();

console.log(`Received cleaned response for question ${i + 1}:`, cleanedResponse);

  // Save the analysis answer using our dedicated utility and get the analysis id.
  const analysisId = await saveAnswer(documentId, i + 1, question, cleanedResponse, user.id) ?? '';
  console.log(`Analysis answer saved with ID ${analysisId} for question ${i + 1}`);
  

  analysisResults.push({
    question,
    answer: cleanedResponse,
    analysisId,
    user_id: user.id,
  });
  }
  
const reportId = await saveReport(documentId, user.id, JSON.stringify(analysisResults), user.email) ?? '';
console.log(`Full report saved with ID: ${reportId}`);

return NextResponse.json({
  responses: analysisResults, // an array of { question, answer, analysisId, usedTokens } objects
  chunkCount: chunks.length,
  reportId: reportId,
});
} catch (error) {
  console.error("Error during analysis:", error);
  return NextResponse.json(
    { error: "An error occurred during the analysis process." },
    { status: 500 }
  );
}
}