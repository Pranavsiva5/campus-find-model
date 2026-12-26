import { useState } from "react";
import { useApp } from "./store.jsx";
import { CATEGORIES, COLORS, findMatches } from "./match.js";
import { compressImage } from "./utils.js";
import { zoneOf } from "./campus.js";
import CampusMap from "./CampusMap.jsx";

export default function ReportForm({ go }) {
  const { addItem, isStaff, items } = useApp();
  const [type, setType] = useState("lost");
  const [f, setF] = useState({
    title: "", category: CATEGORIES[0], color: COLORS[0], location: "",
    date: new Date().toISOString().slice(0, 10), description: "", question: "", answer: "", photo: "",
  });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const kind = isStaff ? type : "lost";

  // Live duplicate / match detection while the user types
  const pool = items.filter((i) => i.type !== kind && i.status === "open");
  const live = f.title.trim().length > 2 ? findMatches({ ...f, type: kind }, pool, 40).slice(0, 3) : [];

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (file) setF({ ...f, photo: await compressImage(file) });
  };

  const submit = (e) => {
    e.preventDefault();
    if (!f.title.trim() || !f.location.trim()) return setErr("Title and location are required.");
    if (kind === "found" && (!f.question.trim() || !f.answer.trim()))
      return setErr("Add a private verification question and its answer for found items.");
    const id = addItem({ ...f, type: kind });
    go("/item/" + id);
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{kind === "lost" ? "Report a lost item" : "Post a found item"}</h2>
      {isStaff && (
        <div className="tabs">
          <button type="button" className={type === "lost" ? "tab active" : "tab"} onClick={() => setType("lost")}>Lost</button>
          <button type="button" className={type === "found" ? "tab active" : "tab"} onClick={() => setType("found")}>Found (handed in)</button>
        </div>
      )}
      <label>What is it?</label>
      <input value={f.title} onChange={set("title")} placeholder="e.g. Blue iPhone 13" />

      {live.length > 0 && (
        <div className="callout">
          <strong>👀 Already on the board — check before submitting</strong>
          {live.map((m) => (
            <a key={m.item.id} className="match" href={"#/item/" + m.item.id} target="_blank" rel="noreferrer">
              <span><b>{m.item.title}</b> <small className="muted">{m.item.location}</small></span>
              <span className="score-chip">{m.score}%</span>
            </a>
          ))}
        </div>
      )}

      <div className="two">
        <div>
          <label>Category</label>
          <select value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <div>
          <label>Main colour</label>
          <select value={f.color} onChange={set("color")}>{COLORS.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
      </div>

      <label>{kind === "lost" ? "Where did you last see it? (tap the map)" : "Where was it found? (tap the map)"}</label>
      <CampusMap selected={zoneOf(f.location)} onPick={(z) => z && setF({ ...f, location: z })} />
      <input value={f.location} onChange={set("location")} placeholder="Add detail, e.g. Library 3rd Floor" style={{ marginTop: ".5rem" }} />

      <label>Date</label>
      <input type="date" max={new Date().toISOString().slice(0, 10)} value={f.date} onChange={set("date")} />
      <label>Description</label>
      <textarea rows="3" value={f.description} onChange={set("description")} placeholder="Brand, marks, stickers, case, contents…" />

      {kind === "found" && (
        <div className="callout">
          <strong>🔒 Private verification (hidden from the public)</strong>
          <label>Question only the real owner can answer</label>
          <input value={f.question} onChange={set("question")} placeholder="e.g. What is the lock screen wallpaper?" />
          <label>Correct answer</label>
          <input value={f.answer} onChange={set("answer")} placeholder="e.g. dog" />
        </div>
      )}

      <label>Photo (optional)</label>
      <input type="file" accept="image/*" onChange={onPhoto} />
      {f.photo && <img className="preview" src={f.photo} alt="preview" />}

      {err && <p className="error">{err}</p>}
      <button className="btn full">Submit {kind} report</button>
    </form>
  );
}
