import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold mb-6 text-gray-900">
          TaskFlow
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          A modern task management dashboard for teams. Organize projects,
          track progress, and collaborate effectively.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/settings"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
          >
            Settings
          </Link>
        </div>
      </div>
    </main>
  );
}
