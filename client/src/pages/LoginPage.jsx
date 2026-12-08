import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function LoginPage({ defaultTab = "student" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isStudent, loginStudent, loginAdmin } = useAuth();

  const initialTab = location.pathname === "/admin/login" ? "admin" : defaultTab;
  const [tab, setTab] = useState(initialTab);
  const [identifier, setIdentifier] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setTab(location.pathname === "/admin/login" ? "admin" : defaultTab);
    setError("");
  }, [location.pathname, defaultTab]);

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) navigate("/admin", { replace: true });
      else if (isStudent) navigate("/student/dashboard", { replace: true });
    }
  }, [isAuthenticated, isAdmin, isStudent, navigate]);

  async function handleStudentSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginStudent(identifier, password);
      navigate("/student/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin(username, password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Admin login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B8860B]">
          Portal Access
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-[#111111]">
          {tab === "student" ? "Student Portal Login" : "Admin Login"}
        </h1>
      </div>

      <div className="grid grid-cols-2 border border-[#E2E0D8] bg-[#FFFFFF]">
        <button
          type="button"
          onClick={() => {
            setTab("student");
            setError("");
          }}
          className={`px-4 py-2.5 text-sm font-medium ${
            tab === "student"
              ? "bg-[#111111] text-[#FFFFFF]"
              : "bg-[#FFFFFF] text-[#4B5563] hover:text-[#111111]"
          }`}
        >
          Student Login
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("admin");
            setError("");
          }}
          className={`border-l border-[#E2E0D8] px-4 py-2.5 text-sm font-medium ${
            tab === "admin"
              ? "bg-[#111111] text-[#FFFFFF]"
              : "bg-[#FFFFFF] text-[#4B5563] hover:text-[#111111]"
          }`}
        >
          Admin Login
        </button>
      </div>

      {error && (
        <div className="border border-[#991B1B]/40 bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {tab === "student" ? (
        <form
          onSubmit={handleStudentSubmit}
          className="space-y-4 border border-[#E2E0D8] bg-[#FFFFFF] p-6"
        >
          <div>
            <label className="block text-sm font-medium text-[#111111]">
              Registration ID or Registered Phone Number
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. VTC-2026-001 or 9876543210"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your portal password"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in to Student Dashboard"}
          </button>

          <p className="border-t border-[#E2E0D8] pt-3 text-xs text-[#4B5563]">
            New student?{" "}
            <Link to="/register" className="font-medium text-[#111111] underline">
              Register here
            </Link>{" "}
            to receive your Registration ID.
          </p>
        </form>
      ) : (
        <form
          onSubmit={handleAdminSubmit}
          className="space-y-4 border border-[#E2E0D8] bg-[#FFFFFF] p-6"
        >
          <div>
            <label className="block text-sm font-medium text-[#111111]">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Admin username"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#111111]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              className="mt-1.5 w-full rounded-[2px] border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[2px] border border-[#111111] bg-[#111111] px-4 py-2.5 text-sm font-medium text-[#FFFFFF] hover:bg-[#2A2A2A] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in as Admin"}
          </button>
        </form>
      )}
    </div>
  );
}
