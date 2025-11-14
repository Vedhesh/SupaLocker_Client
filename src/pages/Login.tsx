import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storage } from "@/lib/storage";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existingUser = storage.getUser();
    const did = storage.getDID();
    const publicKey = storage.getPublicKey();
    if (existingUser && did && publicKey) {
      navigate("/", { replace: true });
    } else if (existingUser) {
      navigate("/identity", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("https://supaloker-server.onrender.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        setError(body.message || "Invalid credentials");
        return;
      }

      const data = await response.json();
      const token = (data as any).token;
      if (token) {
        localStorage.setItem("token", token);
      }
      storage.setUser(email.trim());
      navigate("/identity", { replace: true });
    } catch (err) {
      setError("Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-[#0C2B4E] to-[#1A3D64] relative">
      <img
        src="/logo.png"
        alt="SupaLocker Logo"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-contain"
      />
      <div className="w-full max-w-md">
        <div className="mb-6 sm:mb-8 text-center text-slate-100">
          <h1 className="text-2xl sm:text-3xl font-semibold">Sign in to SupaLocker</h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 px-2">
            Use your email and a password to access your decentralized credential vault.
          </p>
        </div>

        <Card className="p-4 sm:p-6 bg-[#0C2B4E]/90 border border-white/10 text-slate-100 shadow-xl">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="text-xs text-red-400 bg-red-950/40 border border-red-500/40 rounded px-3 py-2">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1 text-slate-200">
                Email
              </label>
              <Input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="bg-[#1A3D64] border-white/10 text-slate-100"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-slate-200">
                Password
              </label>
              <Input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="bg-[#1A3D64] border-white/10 text-slate-100"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || !email || !password}
              className="w-full bg-[#1D546C] hover:bg-[#1A3D64] text-white"
            >
              {submitting ? "Signing in..." : "Continue"}
            </Button>

            <p className="mt-2 text-xs text-slate-300 text-center">
              No account?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="underline text-slate-100 hover:text-white"
              >
                Create one
              </button>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;
