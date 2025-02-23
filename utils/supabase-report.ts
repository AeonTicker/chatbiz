import { createClient } from "@/utils/supabase/server"; // ✅ Use the existing server client
import { nanoid } from "nanoid"; // ✅ Generate short unique URLs

/**
 * Saves a full report containing all analysis questions and answers to Supabase.
 */
export const saveReport = async (
  documentId: string,
  userId: string,
  analysisResults: Array<{ question: string; answer: string; analysisId: string }>
): Promise<string | null> => {
  try {
    // ✅ Initialize Supabase using `createClient()`
    const supabase = await createClient();

    // ✅ Generate a short URL slug
    const reportSlug = nanoid(10); // Example: "abc123xyz"

    // ✅ Construct report entry
    const reportEntry = {
      doc_id: documentId,
      user_id: userId,
      results: analysisResults, // Save full array of Q&A
      report_url: `/report/${reportSlug}`, // Unique slug-based URL
    };

    // ✅ Insert into `reports` table
    const { data, error } = await supabase
      .from("reports")
      .insert([reportEntry])
      .select("id")
      .single();

    if (error) {
      throw new Error(`Failed to save report: ${error.message}`);
    }

    console.log(`Report saved successfully with ID: ${data.id}`);
    return data.id; // ✅ Return the report ID for reference
  } catch (err) {
    console.error("Error saving analysis report:", err);
    return null;
  }
};
