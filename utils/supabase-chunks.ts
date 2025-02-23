// src/utils/supabase-chunks.ts
import { createClient } from "@/utils/supabase/server"; // ✅ Use the existing server client

/**
 * Saves an array of chunks and their embeddings to Supabase.
 * Assumes each chunk corresponds to an embedding.
 */
export const saveChunks = async (
  documentId: string,
  chunks: string[],
  embeddings: number[][],
): Promise<void> => {
  const records = chunks.map((chunk, index) => ({
    document_id: documentId,
    chunk_index: index,
    chunk_text: chunk,
    embedding: embeddings[index], // Store as JSON or use a vector column if available.
  }));

  try {
    // ✅ Initialize Supabase using `createClient()`
    const supabase = await createClient();

  const { error } = await supabase
    .from('document_chunks')
    .insert(records);
  if (error) {
    throw new Error(`Failed to save chunks: ${error.message}`);
  }

  } catch (err) {
    console.error("Error saving document chunks:", err);
  }
};
