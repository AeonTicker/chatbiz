import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function ReportPage({ params }: { params: { slug: string } }) {
  const supabase = await createClient(); // ✅ Await createClient() to get the supabase client

  console.log("Fetching report for slug:", params.slug); // ✅ Debugging log

  // ✅ Fetch report using `slug`
  const { data: report, error } = await supabase
    .from("reports")
    .select("*")
    .eq("report_url", params.slug)
    .single();

  if (error || !report) {
    console.error("Report not found:", error);
    return notFound(); // 🚨 404 if report is not found
  }

  console.log("Fetched Report Data:", report);

  // ✅ Ensure `results` is an array by parsing JSON (if necessary)
  let resultsArray;
  try {
    resultsArray = typeof report.results === "string" ? JSON.parse(report.results) : report.results;
    if (!Array.isArray(resultsArray)) {
      throw new Error("Results is not an array");
    }
  } catch (parseError) {
    console.error("Error parsing results:", parseError);
    return notFound(); // 🚨 404 if results are corrupted
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Analysis Report</h1>
      {resultsArray.map((item: { question: string; answer: string }, index: number) => (
        <div key={index} className="mb-6 p-4 border rounded-lg bg-white shadow">
          <h3 className="text-lg font-semibold">{item.question}</h3>
          <p className="text-gray-700">{item.answer}</p>
        </div>
      ))}
    </div>
  );
}
