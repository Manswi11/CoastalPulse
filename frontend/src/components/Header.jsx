import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="bg-white shadow">
      <div className="container mx-auto p-4 flex items-center justify-between">

        <Link
          to="/"
          className=" text-3xl font-bold text-ocean-800 text-xl"
        >
          Coastal Pulse
        </Link>

        <nav className="space-x-6">
          <Link
            to="/"
            className="inline-block text-ocean-800 text-xl font-bold transition-all duration-300 hover:text-ocean-900 hover:scale-110"
          >
            Home
          </Link>

          <Link
            to="/report"
            className="inline-block text-ocean-800 text-xl font-bold transition-all duration-300 hover:text-ocean-900 hover:scale-110"
          >
            Report Hazard
          </Link>

          <Link
            to="/dashboard"
            className="inline-block text-ocean-800  text-xl font-bold transition-all duration-300 hover:text-ocean-900 hover:scale-110"
          >
            Dashboard
          </Link>

          <Link
            to="/login"
            className="inline-block text-ocean-800 text-xl font-bold transition-all duration-300 hover:text-ocean-900 hover:scale-110"
          >
            Login
          </Link>
        </nav>

      </div>
    </header>
  )
}