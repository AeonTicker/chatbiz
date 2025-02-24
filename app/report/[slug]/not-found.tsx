export default function NotFound() {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <h1 className="text-3xl font-bold text-red-600">404 - Report Not Found</h1>
        <p className="text-gray-600 mt-2">
          The report you&apos;re looking for does not exist or has been removed.
        </p>
        <a
          href="/dashboard"
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
        >
          Go Back to Dashboard
        </a>
      </div>
    );
  }
  