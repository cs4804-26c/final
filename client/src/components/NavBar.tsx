import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 w-full bg-slate-900 text-white shadow z-50">

      <div className="max-w-7xl mx-auto flex items-center justify-between px-8 h-16">

        <div className="text-lg font-semibold">
          T20 Cricket Analytics
        </div>

        <div className="flex gap-6">

          <Link
            to="/"
            className={`hover:text-blue-300 ${
              location.pathname === "/" ? "text-blue-400 font-medium" : ""
            }`}
          >
            Dashboard
          </Link>

          <Link
            to="/about"
            className={`hover:text-blue-300 ${
              location.pathname === "/about" ? "text-blue-400 font-medium" : ""
            }`}
          >
            About
          </Link>

          <Link
            to="/explorer"
            className={`hover:text-blue-300 ${
              location.pathname === "/explorer" ? "text-blue-400 font-medium" : ""
            }`}
          >
            Match Explorer
          </Link>

        </div>

      </div>

    </nav>
  );
}

export default Navbar;