import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function ReportsPage() {
  const supabase = await createClient();
  const { data: reports, error } = await supabase
    .from("reports")
    .select("id, report_url, title, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return <p>Error loading reports.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <ul className="mt-4 space-y-3">
        {reports.map((report) => (
          <li key={report.id} className="border p-3 rounded-md shadow-sm hover:bg-gray-100">
            <Link href={`/report/${report.report_url}`} className="text-lg font-semibold text-blue-600">
              {report.title}
            </Link>
            <p className="text-sm text-gray-500">Created: {new Date(report.created_at).toLocaleDateString()}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
