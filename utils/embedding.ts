// src/utils/embedding.ts
import { HfInference } from "@huggingface/inference";

const hfApiKey = process.env.HUGGINGFACE_API_KEY;
if (!hfApiKey) {
  throw new Error("HuggingFace API key not set in environment variables.");
}
const hfClient = new HfInference(hfApiKey);

/**
 * Embeds a given text chunk.
 * Adjust the model and return type based on your chosen embedding model.
 */
export const embedChunk = async (chunk: string): Promise<number[]> => {
  const result = await hfClient.featureExtraction({
    model: "sentence-transformers/all-MiniLM-L6-v2", // Example model
    inputs: chunk,
  });
  // Assume result returns a vector of numbers.
  return result as number[];
};
