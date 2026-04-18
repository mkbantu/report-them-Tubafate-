"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.ok) {
      router.push("/admin");
    } else {
      setError("Email cyangwa ijambo banga si ryo / Wrong email or password");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#1A3C6E] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <p className="text-3xl font-bold text-[#1A3C6E]">BAMUFATE</p>
          <p className="text-gray-500 text-sm mt-1">Admin Panel — Moderator Login</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input
              type="email" required value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Ijambo banga / Password
            </label>
            <input
              type="password" required value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {error && <p className="text-red-600 text-sm bg-red-50 rounded-lg p-3">{error}</p>}

          <button
            type="submit" disabled={loading}
            className="w-full bg-[#1A3C6E] text-white font-bold py-3 rounded-lg hover:bg-blue-800 disabled:bg-gray-300 transition"
          >
            {loading ? "Tegereza..." : "Injira / Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
