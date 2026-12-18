
import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-100 text-[#10264E] dark:bg-[#0B1220] dark:text-white">
      <h1 className="text-7xl font-bold text-red-500">
        404
      </h1>

      <p className="mt-4 text-slate-500 dark:text-slate-400">
        Page not found
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-[#1755A6] px-5 py-3 text-white transition hover:bg-[#10264E]"
      >
        Back to Dashboard
      </Link>
    </main>
  )
}

export default NotFoundPage
