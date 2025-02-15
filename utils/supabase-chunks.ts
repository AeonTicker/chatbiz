// src/utils/supabase-chunks.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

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
  const { error } = await supabase
    .from('document_chunks')
    .insert(records);
  if (error) {
    throw new Error(`Failed to save chunks: ${error.message}`);
  }
};
