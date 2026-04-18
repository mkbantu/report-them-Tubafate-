"use client";

import { useState } from "react";

export default function TestimonyForm({ postId }: { postId: string }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [story, setStory] = useState("");
  const [date, setDate] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (story.length < 20) return;
    setLoading(true);
    try {
      await fetch("/api/testimonies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, storyRw: story, incidentDate: date || undefined }),
      });
      setDone(true);
    } catch {
      alert("Hari ikibazo. Ongera ugerageze.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700 text-center">
        ✅ Inkuru yawe yakiriwe — Testimony received! Moderator will review it.
      </div>
    );
  }

  return (
    <div>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full text-sm border-2 border-dashed border-blue-200 text-blue-600 rounded-lg py-2.5 font-semibold hover:bg-blue-50 transition"
        >
          👋 Nabibayeho nanjye — This happened to me too
        </button>
      ) : (
        <form onSubmit={submit} className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200">
          <p className="text-xs font-semibold text-gray-600">
            🔒 Inkuru yawe — Your identity is protected
          </p>
          <textarea
            required
            minLength={20}
            rows={3}
            value={story}
            onChange={e => setStory(e.target.value)}
            placeholder="Sobanura ibyabaye... / Describe what happened to you..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
          />
          <input
            type="date"
            value={date}
            max={new Date().toISOString().split("T")[0]}
            onChange={e => setDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading || story.length < 20}
              className="flex-1 bg-[#1A3C6E] text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 disabled:bg-gray-300 transition"
            >
              {loading ? "Tegereza..." : "Ohereza — Submit"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 transition">
              Reka
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
