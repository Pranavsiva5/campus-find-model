// Resize + compress an uploaded image to a small JPEG data-URL (keeps localStorage small).
export function compressImage(file, max = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const ratio = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export const timeAgo = (ts) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
};

export const ageDays = (ts) => Math.floor((Date.now() - ts) / 864e5);

export function downloadCSV(items) {
  const head = ["ID", "Type", "Title", "Category", "Color", "Location", "Date", "Status", "Reporter"];
  const rows = items.map((i) => [i.id, i.type, i.title, i.category, i.color, i.location, i.date, i.status, i.reporter?.name]);
  const csv = [head, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "lost-and-found-report.csv";
  a.click();
}

// Typo-tolerant search: every query word must match some word in the text (substring or 1 typo).
const lev = (a, b) => {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
};

export function fuzzy(q, text) {
  const qs = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!qs.length) return true;
  const ws = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return qs.every((w) => ws.some((x) => x.includes(w) || (w.length > 3 && lev(w, x.slice(0, w.length)) <= 1)));
}
