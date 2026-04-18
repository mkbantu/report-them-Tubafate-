"use client";

import Navbar from "@/components/Navbar";
import { useState } from "react";

const platforms = ["WhatsApp", "Facebook", "Instagram", "X", "TikTok", "Phone", "Other"];
const scamTypes = [
  { value: "financial_fraud", en: "Financial Fraud", rw: "Uburiganya bw'amafaranga" },
  { value: "romance",         en: "Romance Scam",    rw: "Uburiganya bw'urukundo" },
  { value: "fake_job",        en: "Fake Job Offer",  rw: "Akazi k'ikinyoma" },
  { value: "fake_business",   en: "Fake Business",   rw: "Ubucuruzi bw'ikinyoma" },
  { value: "impersonation",   en: "Impersonation",   rw: "Kwiyita undi muntu" },
  { value: "other",           en: "Other",           rw: "Ibindi" },
];
const provinces = [
  { value: "Kigali",   label: "Umujyi wa Kigali / Kigali City" },
  { value: "Northern", label: "Amajyaruguru / Northern Province" },
  { value: "Southern", label: "Amajyepfo / Southern Province" },
  { value: "Eastern",  label: "Iburasirazuba / Eastern Province" },
  { value: "Western",  label: "Iburengerazuba / Western Province" },
];

export default function ReportPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    reporterName: "",
    scammerName: "",
    platform: "",
    contactInfo: "",
    scamType: "",
    rawStory: "",
    incidentDate: "",
    location: "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setSubmitted(true);
    } catch {
      alert("Hari ikibazo. Ongera ugerageze. / Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <>
        <Navbar />
        <main className="max-w-xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-[#1A3C6E] mb-2">Raporo yoherejwe!</h2>
          <p className="text-gray-600 mb-2">Report Submitted!</p>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            Raporo yawe yakiriwe. Umugenzuzi azayisubiraho vuba.
            Urakoze gushyigikira Bamufate.
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Your report has been received. A moderator will review it shortly.
            Thank you for protecting Rwanda.
          </p>
          <button
            onClick={() => { setSubmitted(false); setForm({ reporterName: "", scammerName: "", platform: "", contactInfo: "", scamType: "", rawStory: "", incidentDate: "", location: "" }); }}
            className="mt-8 bg-[#1A3C6E] text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition"
          >
            Tanga undi / Submit Another
          </button>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-10">
        {/* Privacy banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8 flex gap-3">
          <span className="text-2xl">🔒</span>
          <div>
            <p className="font-semibold text-[#1A3C6E] text-sm">Ubwirasi bwawe bwarinzwe — Your identity is protected</p>
            <p className="text-xs text-gray-500 mt-0.5">
              The scammer will never know who reported them. Your name is optional.
            </p>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-[#1A3C6E] mb-1">Tanga raporo y&apos;umunyerere</h1>
        <p className="text-gray-500 text-sm mb-8">Report a Scammer</p>

        <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          {/* Reporter name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Amazina yawe <span className="text-gray-400 font-normal">(Ntibikenewe / Optional)</span>
            </label>
            <input
              type="text"
              value={form.reporterName}
              onChange={(e) => set("reporterName", e.target.value)}
              placeholder="Siga ubusa kugirango utagaragare / Leave blank to stay anonymous"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Scammer name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Izina ry&apos;umunyerere <span className="text-red-500">*</span>
              <span className="text-gray-400 font-normal ml-1">/ Scammer&apos;s Name</span>
            </label>
            <input
              type="text"
              required
              value={form.scammerName}
              onChange={(e) => set("scammerName", e.target.value)}
              placeholder="Izina cyangwa izina bawita / Full name or alias"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          {/* Platform + Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Urubuga <span className="text-red-500">*</span> / Platform
              </label>
              <select
                required
                value={form.platform}
                onChange={(e) => set("platform", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
              >
                <option value="">Hitamo / Choose</option>
                {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Telefoni / Contact Info <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.contactInfo}
                onChange={(e) => set("contactInfo", e.target.value)}
                placeholder="+250 7XX... or @handle"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
          </div>

          {/* Scam type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Ubwoko bw&apos;uburiganya <span className="text-red-500">*</span> / Type of Scam
            </label>
            <select
              required
              value={form.scamType}
              onChange={(e) => set("scamType", e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
            >
              <option value="">Hitamo / Choose</option>
              {scamTypes.map(({ value, en, rw }) => (
                <option key={value} value={value}>{rw} / {en}</option>
              ))}
            </select>
          </div>

          {/* Story */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Ibyabaye <span className="text-red-500">*</span> / What Happened
            </label>
            <textarea
              required
              minLength={50}
              rows={5}
              value={form.rawStory}
              onChange={(e) => set("rawStory", e.target.value)}
              placeholder="Sobanura neza ibyabaye... / Describe exactly what happened (min 50 characters)..."
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">{form.rawStory.length} / min 50 characters</p>
          </div>

          {/* Date + Province */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Itariki <span className="text-red-500">*</span> / Date of Incident
              </label>
              <input
                type="date"
                required
                max={new Date().toISOString().split("T")[0]}
                value={form.incidentDate}
                onChange={(e) => set("incidentDate", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Intara <span className="text-red-500">*</span> / Province
              </label>
              <select
                required
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white"
              >
                <option value="">Hitamo / Choose</option>
                {provinces.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-lg transition text-sm"
          >
            {loading ? "Tegereza... / Submitting..." : "Ohereza raporo / Submit Report"}
          </button>
        </form>
      </main>
    </>
  );
}
