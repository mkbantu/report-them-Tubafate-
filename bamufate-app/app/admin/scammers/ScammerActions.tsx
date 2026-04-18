"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  scammerId: string;
  canonicalName: string;
  aliases: string[];
}

export default function ScammerActions({ scammerId, canonicalName, aliases }: Props) {
  const router = useRouter();
  const [open, setOpen]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const [newAlias, setNewAlias] = useState("");
  const [mergeId, setMergeId]   = useState("");

  async function addAlias() {
    if (!newAlias.trim()) return;
    setLoading(true);
    await fetch(`/api/admin/scammers/${scammerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_alias", alias: newAlias.trim() }),
    });
    setNewAlias("");
    router.refresh();
    setLoading(false);
  }

  async function mergeInto() {
    if (!mergeId.trim()) return alert("Enter the target scammer ID");
    if (!confirm(`Merge ${canonicalName} INTO scammer ${mergeId}? This cannot be undone.`)) return;
    setLoading(true);
    const res = await fetch(`/api/admin/scammers/${scammerId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "merge_into", targetId: mergeId.trim() }),
    });
    if (res.ok) {
      router.refresh();
    } else {
      const err = await res.json();
      alert(err.error || "Merge failed");
    }
    setLoading(false);
  }

  return (
    <div className="text-right">
      <button
        onClick={() => setOpen(o => !o)}
        className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded px-2 py-1 transition"
      >
        {open ? "▲ Close" : "⚙ Manage"}
      </button>

      {open && (
        <div className="mt-2 bg-gray-50 border border-gray-200 rounded-xl p-4 text-left space-y-4 w-64">
          {/* Add alias */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Add Alias</p>
            <div className="flex gap-1">
              <input
                value={newAlias}
                onChange={e => setNewAlias(e.target.value)}
                placeholder="e.g. Jean Paul"
                className="flex-1 text-xs border rounded px-2 py-1"
              />
              <button
                onClick={addAlias}
                disabled={loading}
                className="text-xs bg-[#1A3C6E] text-white px-2 py-1 rounded disabled:opacity-50"
              >
                Add
              </button>
            </div>
            {aliases.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {aliases.map(a => (
                  <span key={a} className="text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Merge into */}
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Merge Into</p>
            <p className="text-xs text-gray-400 mb-1">
              Moves all posts &amp; contacts to another profile, then deletes this one.
            </p>
            <div className="flex gap-1">
              <input
                value={mergeId}
                onChange={e => setMergeId(e.target.value)}
                placeholder="Target scammer ID"
                className="flex-1 text-xs border rounded px-2 py-1 font-mono"
              />
              <button
                onClick={mergeInto}
                disabled={loading}
                className="text-xs bg-red-600 text-white px-2 py-1 rounded disabled:opacity-50"
              >
                Merge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
