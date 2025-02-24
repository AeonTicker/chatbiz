import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { PageProps } from "@/types/PageProps"; // Adjust the path to the correct type declarations


const questionCaptions: Record<string, string> = {
  "Summarize the paper in one sentence for a secondary school student level.":
    "📖 Simple Summary",
  "How viable is the intellectual property (IP) for this technology? Assess its patentability, the freedom-to-operate given existing IP, and the overall strength and protectability of the IP.":
    "🔑 Intellectual Property Viability",
  "What is the market potential of this technology? Please estimate the addressable market size and growth, discuss its competitive advantage, and explain how it meets a pressing customer need.":
    "📈 Market Potential",
  "What is the scalability and commercial feasibility of this technology? Consider its potential for mass production, the cost and complexity of development, and any regulatory challenges it might face.":
    "🚀 Scalability & Feasibility",
  "How does this technology differentiate itself from competitors? Analyze its technical superiority, barriers to entry, and whether it has platform potential for multiple applications.":
    "🎯 Competitive Differentiation",
  "What are the development risks and associated costs for this technology? Discuss the likelihood of technical failure, the estimated funding required, and the expected time to market.":
    "⚠️ Development Risks & Costs",
  "How capable is the research team behind this technology? Evaluate the team's expertise, commitment, and the availability of external advisors or industry partners.":
    "👥 Research Team Strength",
  "What is the potential for partnerships in bringing this technology to market? Identify possible licensees, industry collaborators, or investors, and explain why the technology is attractive to them.":
    "🤝 Partnership Potential",
  "What is the societal and environmental impact of this technology? Assess its ability to solve critical societal challenges and its environmental footprint regarding sustainable innovation.":
    "🌍 Societal & Environmental Impact",
};

// ✅ Fix: Ensure params is NOT async or a Promise
export default async function ReportPage({ params }: PageProps) {
  if (!params || typeof params !== "object" || !params.slug) {
    console.error("Invalid params:", params);
    return notFound();
  }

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
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Analysis Report</h1>
      {resultsArray.map((item: { question: string; answer: string }, index: number) => (
        <div key={index} className="mb-6 p-4 border rounded-lg bg-white shadow">
          <h3 className="text-lg font-semibold mb-4">
            {questionCaptions[item.question] || item.question}  
          </h3>
          <p className="text-gray-700">{item.answer}</p>
        </div>
      ))}
    </div>
  );
}
