import { createClient } from "@/utils/supabase/server"; // ✅ Use the existing server client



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
  answer: string,
  userId: string
): Promise<string | null> => {

  try {
    // ✅ Initialize Supabase using your existing `createClient()`
    const supabase = await createClient();

    // ✅ Ensure `user_id` is valid
    if (!userId) {
      throw new Error("Missing user_id. Cannot save answer.");
    }
  
  const { data, error } = await supabase
    .from('analysis')
    .insert([{ doc_id: docId, question_number: questionNumber, question, answer, user_id: userId }])
    .select('id');

  if (error || !data || data.length === 0) {
    throw new Error(`Failed to save answer: ${error?.message || "No data returned"}`);
  }
  return data[0].id;

  } catch (err) {
    console.error("Error saving analysis answer:", err);
    return null;
  }
};
