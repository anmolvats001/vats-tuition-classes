import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { INSTITUTE_INFO } from "../constants/batches";

export default function Layout({ children }) {
  const { isAuthenticated, isAdmin, isStudent, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm transition-colors ${
      isActive
        ? "font-semibold text-[#111111] underline decoration-[#B8860B] decoration-2 underline-offset-4"
        : "text-[#4B5563] hover:text-[#111111]"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#111111]">
      <header className="no-print border-b border-[#E2E0D8] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3"
          >
            <img
              src="/favicon.svg"
              alt="Vats Tuition Classes logo"
              className="h-9 w-9 shrink-0 rounded-[2px]"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-serif text-xl font-semibold tracking-tight text-[#111111]">
                {INSTITUTE_INFO.name}
              </span>
              <span className="text-xs text-[#4B5563]">
                {INSTITUTE_INFO.locality}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-[2px] border border-[#E2E0D8] px-3 py-1.5 text-xs font-medium text-[#111111] md:hidden"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>

          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/batches" className={navLinkClass}>
              Batches
            </NavLink>
            <NavLink to="/register" className={navLinkClass}>
              Register
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>

            {isStudent && (
              <NavLink to="/student/dashboard" className={navLinkClass}>
                Student Dashboard
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin Dashboard
              </NavLink>
            )}
            {!isAuthenticated ? (
              <NavLink
                to="/login"
                className="rounded-[2px] border border-[#111111] px-3 py-1.5 text-sm font-medium text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
              >
                Student Login
              </NavLink>
            ) : (
              <div className="flex items-center gap-3 border-l border-[#E2E0D8] pl-4">
                <span className="text-xs text-[#4B5563]">
                  {user?.registrationId || user?.username}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-[2px] border border-[#E2E0D8] px-2.5 py-1 text-xs font-medium text-[#4B5563] hover:border-[#111111] hover:text-[#111111]"
                >
                  Log out
                </button>
              </div>
            )}
          </nav>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#E2E0D8] bg-[#FFFFFF] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-3">
              <NavLink to="/" end onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/batches" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Batches
              </NavLink>
              <NavLink to="/register" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Register
              </NavLink>
              <NavLink to="/contact" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                Contact
              </NavLink>
              {isStudent && (
                <NavLink
                  to="/student/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass}
                >
                  Student Dashboard
                </NavLink>
              )}
              {isAdmin && (
                <NavLink to="/admin" onClick={() => setMenuOpen(false)} className={navLinkClass}>
                  Admin Dashboard
                </NavLink>
              )}
              {!isAuthenticated ? (
                <NavLink
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-block w-fit rounded-[2px] border border-[#111111] px-3 py-1.5 text-sm font-medium text-[#111111]"
                >
                  Student Login
                </NavLink>
              ) : (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-fit rounded-[2px] border border-[#E2E0D8] px-3 py-1 text-xs font-medium text-[#111111]"
                >
                  Log out ({user?.registrationId || user?.username})
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="no-print border-t border-[#E2E0D8] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 text-sm text-[#4B5563] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[#111111]">
              {INSTITUTE_INFO.name} — {INSTITUTE_INFO.address}
            </p>
            <p>
              Phone:{" "}
              <a href="tel:7983704504" className="underline hover:text-[#111111]">
                7983704504
              </a>{" "}
              (Anmol) |{" "}
              <a href="tel:9389525789" className="underline hover:text-[#111111]">
                9389525789
              </a>{" "}
              (Nitisha) |{" "}
              <a
                href={INSTITUTE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#111111]"
              >
                Google Maps
              </a>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/contact" className="hover:text-[#111111]">
              {INSTITUTE_INFO.hours}
            </Link>
            <span className="text-[#E2E0D8]">|</span>
            <Link to="/admin/login" className="text-[#4B5563] underline hover:text-[#111111]">
              Admin Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
