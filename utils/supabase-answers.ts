// src/utils/supabase-answers.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Saves an answer record to the 'analysis' table.
 * Table columns: id, doc_id, created_at, question_number, question, answer.
 * @param docId The ID of the analyzed document.
 * @param questionNumber The sequence number of the question.
 * @param question The text of the question.
 * @param answer The LLM's answer.
 * @returns The auto-generated analysis id.
 */
export const saveAnswer = async (
  docId: string,
  questionNumber: number,
  question: string,
  answer: string
): Promise<string> => {
  const { data, error } = await supabase
    .from('analysis')
    .insert([{ doc_id: docId, question_number: questionNumber, question, answer }])
    .select('id');

  if (error || !data || data.length === 0) {
    throw new Error(`Failed to save answer: ${error?.message || "No data returned"}`);
  }
  return data[0].id;
};
