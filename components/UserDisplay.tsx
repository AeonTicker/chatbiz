'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

const UserDisplay = ({ user }: { user: { id?: string; email?: string } }) => {
  const [reports, setReports] = useState<{ id: string; report_url: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      if (!user?.id) return;

      setLoading(true);
      const supabase = createClient();

      const { data, error } = await supabase
        .from("reports")
        .select("id, report_url")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setReports(data || []);
      }

      setLoading(false);
    };

    fetchReports();
  }, [user?.id]);

  if (!user?.email) {
    return <p>No user data available</p>; // ✅ Handles cases where user is missing
  }

  return (
    <div className="p-4 bg-white text-black pl-9 mb-4">
      <p className="text-lg font-semibold">Hello {user.email}</p>

      {/* Show reports if available */}
      <div className="mt-4">
        <h3 className="text-md font-semibold mb-2">Your Reports</h3>
        {loading ? (
          <p className="text-gray-600">Loading reports...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : reports.length > 0 ? (
          <ul className="list-disc list-inside space-y-2">
            {reports.map((report) => (
              <li key={report.id}>
                <Link 
                  href={`/report/${report.report_url}`}
                  className="text-blue-600 hover:underline"
                  target = "_blank"
                  rel = "noopener noreferrer"
                >
                  View Report: {report.report_url}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">No reports found.</p>
        )}
      </div>
    </div>
  );
};

export default UserDisplay;
