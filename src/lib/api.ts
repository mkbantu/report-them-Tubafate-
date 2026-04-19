// Base URL — change to your deployed URL in production
export const API_BASE = "http://localhost:3000";

export async function fetchPosts(params?: {
  platform?: string;
  scamType?: string;
  location?: string;
  q?: string;
}) {
  const url = new URL(`${API_BASE}/api/posts`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Failed to fetch posts");
  return res.json();
}

export async function fetchScammer(id: string) {
  const res = await fetch(`${API_BASE}/api/scammers/${id}`);
  if (!res.ok) throw new Error("Not found");
  return res.json();
}

export async function searchScammers(q: string) {
  const res = await fetch(`${API_BASE}/api/scammers?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

export async function submitReport(data: {
  reporterName?: string;
  scammerName: string;
  platform: string;
  contactInfo: string;
  scamType: string;
  rawStory: string;
  location: string;
  incidentDate: string;
}) {
  const res = await fetch(`${API_BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Submission failed");
  }
  return res.json();
}

export async function submitTestimony(data: {
  postId: string;
  storyRw?: string;
  storyEn?: string;
  incidentDate?: string;
}) {
  const res = await fetch(`${API_BASE}/api/testimonies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Testimony failed");
  }
  return res.json();
}
