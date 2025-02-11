"use client";

import { useState } from "react";

export default function Home() {
  const [corpName, setCorpName] = useState("");
  const [corpDescription, setCorpDescription] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);


  const handleSubmit = async () => {
    setLoading(true); // Start loading
    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ corpName, corpDescription, customPrompt }),
      });

      const data = await response.json();
      setResult(data.response);
    } catch (error) {
      console.error("Error during request:", error);
    }
    finally {
      setLoading(false); // End loading
    }
  };

  return (
    <main className="flex flex-col items-center p-6 min-h-screen bg-background text-foreground">
      <h1 className="text-3xl font-bold mb-6">Welcome to ChatBiz</h1>
      <div className="w-full max-w-md">
        <input
          type="text"
          placeholder="Enter Corporation Name"
          value={corpName}
          onChange={(e) => setCorpName(e.target.value)}
          className="w-full bg-background text-foreground border border-foreground rounded px-4 py-2 mb-4"
        />
        <textarea
          placeholder="Describe the Corporation"
          value={corpDescription}
          onChange={(e) => setCorpDescription(e.target.value)}
          rows={4}
          className="w-full bg-background text-foreground border border-foreground rounded px-4 py-2 mb-4"
        ></textarea>
        <textarea
          placeholder="Custom Prompt (Optional)"
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          rows={3}
          className="w-full bg-background text-foreground border border-foreground rounded px-4 py-2 mb-4"
        ></textarea>
        <button
        onClick={handleSubmit}
        disabled={loading}
        className={`flex justify-center items-center px-4 py-2 rounded w-full ${
          loading
            ? "bg-gray-500 cursor-not-allowed"
            : "bg-foreground text-background hover:bg-opacity-80"
        }`}
        >
        {loading ? (
            <div className="w-5 h-5 border-4 border-t-transparent border-foreground rounded-full spinner-multicolor"></div>
        ) : (
          "Go"
        )}
      </button>
      </div>
      {result && (
        <div className="mt-6 p-4 border border-foreground rounded bg-background text-foreground w-full max-w-md">
          <h2 className="text-xl font-semibold">Response:</h2>
          <pre>{result}</pre>
        </div>
      )}
    </main>
  );
}
