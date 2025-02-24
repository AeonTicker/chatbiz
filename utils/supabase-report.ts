import { createClient } from "@/utils/supabase/server"; // ✅ Use server client
import { nanoid } from "nanoid"; // ✅ Generate unique report URLs
import { sendReportEmail } from "@/utils/email"; // ✅ Import the email function


/**
 * Saves a full report containing all analysis questions and answers to Supabase.
 */
export const saveReport = async (
  documentId: string,
  userId: string,
  analysisResults: string, // Now accepting JSON string instead of array
  userEmail: string,
): Promise<string | null> => {
  try {
    // ✅ Initialize Supabase
    const supabase = await createClient();

    // ✅ Generate a unique report slug (10-character random string)
    const reportSlug = nanoid(10); // Example: "abc123xyz"

    // ✅ Construct the report entry
    const reportEntry = {
      doc_id: documentId,
      user_id: userId,
      results: analysisResults, // Full array of Q&A
      report_url: reportSlug, // Unique slug-based URL
    };

    // ✅ Insert into `reports` table
    const { data, error } = await supabase
      .from("reports")
      .insert([reportEntry])
      .select("id, report_url")
      .single();

    if (error) {
      throw new Error(`Failed to save report: ${error.message}`);
    }

    console.log(`Report saved successfully with ID: ${data.id} and URL: ${data.report_url}`);

    // ✅ Send Email Notification
    await sendReportEmail(userEmail, reportSlug);

    console.log(`SendReport called with user email: ${userEmail}`);

    return data.report_url; // ✅ Return the report URL
  } catch (err) {
    console.error("Error saving analysis report:", err);
    return null;
  }
};
