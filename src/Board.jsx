import { useEffect, useMemo, useState } from "react";
import { useApp } from "./store.jsx";
import { CATEGORIES } from "./match.js";
import { ageDays, fuzzy } from "./utils.js";
import { zoneOf } from "./campus.js";
import CampusMap from "./CampusMap.jsx";
import Photo from "./Photo.jsx";

export function StatusPill({ status }) {
  return <span className={"pill " + status}>{status}</span>;
}

const fmtDate = (d) => {
  const x = new Date(d);
  return isNaN(x) ? d : x.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function ItemCard({ item, score }) {
  const stale = item.type === "found" && item.status === "open" && ageDays(item.createdAt) > 30;
  return (
    <a className="item" href={"#/item/" + item.id}>
      <div className="thumb">
        <Photo key={item.id} item={item} />
        <span className={"tag " + item.type}>{item.type === "lost" ? "Lost" : "Found"}</span>
        {score != null && <span className="score">{score}% match</span>}
        {stale && <span className="stale">30d+ unclaimed</span>}
      </div>
      <div className="body">
        <div className="meta">
          <span>{item.category}</span>
          <span className={"st " + item.status}>{item.status}</span>
        </div>
        <h3>{item.title}</h3>
        <p className="muted">{item.location}</p>
        <p className="muted small">{fmtDate(item.date)}</p>
      </div>
    </a>
  );
}

const Chip = ({ on, onClick, children }) => (
  <button type="button" className={"chip" + (on ? " on" : "")} onClick={onClick}>{children}</button>
);

export default function Board({ zone: zoneProp }) {
  const { items, t } = useApp();
  const [type, setType] = useState("all");
  const [cat, setCat] = useState("All");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [zone, setZone] = useState(zoneProp || null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => setZone(zoneProp || null), [zoneProp]);

  const base = useMemo(
    () =>
      items
        .filter((i) => (type === "all" || i.type === type) && (cat === "All" || i.category === cat) && (status === "all" || i.status === status))
        .filter((i) => fuzzy(q, [i.title, i.description, i.location, i.color, i.category].join(" "))),
    [items, type, cat, status, q]
  );

  const heat = {};
  base.forEach((i) => {
    const z = zoneOf(i.location);
    if (z) heat[z] = (heat[z] || 0) + 1;
  });

  const list = base
    .filter((i) => !zone || zoneOf(i.location) === zone)
    .sort((a, b) => (sort === "new" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));

  return (
    <>
      <div className="between">
        <div>
          <h1 className="page-title">Discovery Board</h1>
          <p className="muted" style={{ margin: 0 }}>
            {sort === "new" ? "Newest first" : "Oldest first"} · {list.length} of {items.length} reports
          </p>
        </div>
        <button className="btn ghost" onClick={() => setShowMap(!showMap)}>{showMap ? "Hide map" : "🗺 Map view"}</button>
      </div>

      <div className="filters" style={{ marginTop: "1.2rem" }}>
        <input className="search" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="chips">
        <Chip on={type === "all"} onClick={() => setType("all")}>All Items</Chip>
        <Chip on={type === "lost"} onClick={() => setType("lost")}>Lost</Chip>
        <Chip on={type === "found"} onClick={() => setType("found")}>Found</Chip>
        <span className="chip-gap" />
        {["All", ...CATEGORIES].map((c) => (
          <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>
        ))}
      </div>

      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Any status</option><option value="open">Open</option><option value="claimed">Claimed</option><option value="resolved">Resolved</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest first</option><option value="old">Oldest first</option>
        </select>
      </div>

      {(showMap || zone) && <CampusMap heat={heat} selected={zone} onPick={setZone} />}
      {zone && (
        <p className="muted">Showing items near <b>{zone}</b>. <button className="link" onClick={() => setZone(null)}>Clear</button></p>
      )}
      {list.length === 0 ? <p className="empty">No reports match your filters.</p> : (
        <div className="grid">{list.map((i) => <ItemCard key={i.id} item={i} />)}</div>
      )}
    </>
  );
}
