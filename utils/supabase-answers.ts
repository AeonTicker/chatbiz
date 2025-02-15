import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Saves an answer record to the 'analysis' table.
 * Table columns: id, doc_id, created_at, question1, answer1.
 * @param docId The ID of the analyzed document.
 * @param question1 The question that was asked.
 * @param answer1 The LLM's answer.
 * @returns The auto-generated analysis id.
 */


export const saveAnswer = async (docId: string, question1: string, answer1: string): Promise<string> => {
  const { data, error } = await supabase
    .from('analysis')
    .insert([{ doc_id: docId, question1, answer1 }])
    .select('id'); // specify the uuid column, or use .select() to return all columns

  if (error || !data || data.length === 0) {
    throw new Error(`Failed to save answer: ${error?.message || "No data returned"}`);
  }
  // Return the auto-generated analysis id.
  return data[0].id;
};
