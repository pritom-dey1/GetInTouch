import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="w-full max-w-md rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Realtime Chat</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Choose an option to continue</p>
        <div className="mt-6 space-y-3">
          <Link
            href="/login"
            className="block w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-center font-medium hover:opacity-90 transition"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 px-4 py-2 text-center font-medium hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
          >
            Create Account
          </Link>
          <Link
            href="/chat"
            className="block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 px-4 py-2 text-center font-medium hover:bg-zinc-100 dark:hover:bg-zinc-700 transition"
          >
            Open Chat UI
          </Link>
        </div>
      </main>
    </div>
  );
}
