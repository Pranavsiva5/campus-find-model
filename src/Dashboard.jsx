import { useApp } from "./store.jsx";
import { CATEGORIES } from "./match.js";
import { ageDays, downloadCSV, timeAgo } from "./utils.js";
import { zoneOf } from "./campus.js";
import CampusMap from "./CampusMap.jsx";
import { ClaimThread } from "./ItemPage.jsx";

function Trend({ items }) {
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
  const series = (t) => days.map((d) => items.filter((i) => i.type === t && new Date(i.createdAt).toISOString().slice(0, 10) === d).length);
  const lost = series("lost");
  const found = series("found");
  const max = Math.max(1, ...lost, ...found);
  const W = 600, H = 150, P = 20;
  const pts = (arr) => arr.map((v, i) => `${P + (i * (W - 2 * P)) / 13},${H - P - (v / max) * (H - 2 * P)}`).join(" ");
  return (
    <div className="bars">
      <svg viewBox={`0 0 ${W} ${H}`} className="trend">
        <polyline points={pts(lost)} fill="none" stroke="var(--bad)" strokeWidth="3" />
        <polyline points={pts(found)} fill="none" stroke="var(--ok)" strokeWidth="3" />
        <text x={P} y={H - 4} className="axis">{days[0].slice(5)}</text>
        <text x={W - P} y={H - 4} textAnchor="end" className="axis">{days[13].slice(5)}</text>
      </svg>
      <small><span style={{ color: "var(--bad)" }}>● Lost</span> &nbsp; <span style={{ color: "var(--ok)" }}>● Found</span> · last 14 days</small>
    </div>
  );
}

export default function Dashboard() {
  const { items, claims, decideClaim, markReturned, deleteItem, resetDemo } = useApp();
  const pending = claims.filter((c) => c.status === "pending");
  const count = (s) => items.filter((i) => i.status === s).length;
  const rate = items.length ? Math.round((count("resolved") / items.length) * 100) : 0;
  const byCat = CATEGORIES.map((c) => ({ c, n: items.filter((i) => i.category === c).length }));
  const max = Math.max(1, ...byCat.map((x) => x.n));
  const toReturn = items.filter((i) => i.status === "claimed");
  const stale = items.filter((i) => i.type === "found" && i.status === "open" && ageDays(i.createdAt) > 30);
  const done = items.filter((i) => i.resolvedAt);
  const avgHrs = done.length ? Math.round(done.reduce((s, i) => s + (i.resolvedAt - i.createdAt), 0) / done.length / 36e5) : 0;
  const heat = {};
  items.forEach((i) => {
    const z = zoneOf(i.location);
    if (z) heat[z] = (heat[z] || 0) + 1;
  });

  return (
    <>
      <div className="between">
        <h2>Staff dashboard</h2>
        <div className="row">
          <button className="btn ghost" onClick={() => downloadCSV(items)}>⬇ Export CSV</button>
          <button className="btn ghost" onClick={() => confirm("Reset all demo data?") && resetDemo()}>Reset demo</button>
        </div>
      </div>

      <div className="stats cards">
        <div><b>{count("open")}</b><span>Open</span></div>
        <div><b>{pending.length}</b><span>Pending claims</span></div>
        <div><b>{count("claimed")}</b><span>Awaiting pickup</span></div>
        <div><b>{rate}%</b><span>Recovery rate</span></div>
        <div><b>{avgHrs}h</b><span>Avg. time to return</span></div>
        <div><b>{stale.length}</b><span>Unclaimed 30d+</span></div>
      </div>

      <h3>Pending claims</h3>
      {pending.length === 0 ? <p className="empty">No claims waiting for review. 🎉</p> : (
        <div className="list">
          {pending.map((c) => {
            const it = items.find((i) => i.id === c.itemId);
            const ok = it && c.answer.trim().toLowerCase() === (it.answer || "").trim().toLowerCase();
            return (
              <div key={c.id} className="row-card col">
                <div className="between">
                  <span><a href={"#/item/" + it?.id}><b>{it?.title}</b></a> — claimed by {c.claimant.name} ({c.claimant.id}) <small className="muted">{timeAgo(c.createdAt)}</small></span>
                  <span className={"pill " + (ok ? "resolved" : "claimed")}>{ok ? "answer matches" : "check answer"}</span>
                </div>
                <small className="muted">Q: {it?.question}</small>
                <small>Their answer: <b>{c.answer}</b> · Expected: <b>{it?.answer}</b></small>
                {c.message && <small className="muted">Note: {c.message}</small>}
                <ClaimThread claim={c} />
                <div className="row">
                  <button className="btn" onClick={() => decideClaim(c.id, true)}>Approve</button>
                  <button className="btn ghost" onClick={() => decideClaim(c.id, false)}>Reject</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h3>Approved — awaiting pickup</h3>
      {toReturn.length === 0 ? <p className="empty">None right now.</p> : (
        <div className="list">
          {toReturn.map((i) => (
            <div key={i.id} className="row-card between">
              <span><b>{i.title}</b> <small className="muted">· {i.location}</small></span>
              <button className="btn" onClick={() => markReturned(i.id)}>Mark returned</button>
            </div>
          ))}
        </div>
      )}

      {stale.length > 0 && (
        <>
          <h3>⚠ Unclaimed over 30 days</h3>
          <div className="list">
            {stale.map((i) => (
              <div key={i.id} className="row-card between">
                <span><b>{i.title}</b> <small className="muted">· {ageDays(i.createdAt)} days · consider donation / disposal policy</small></span>
                <button className="btn ghost" onClick={() => confirm("Delete this report?") && deleteItem(i.id)}>Remove</button>
              </div>
            ))}
          </div>
        </>
      )}

      <h3>Activity trend</h3>
      <Trend items={items} />

      <h3>Hotspot map</h3>
      <CampusMap heat={heat} />

      <h3>Reports by category</h3>
      <div className="bars">
        {byCat.map(({ c, n }) => (
          <div key={c} className="bar-row">
            <span>{c}</span>
            <div className="bar"><div style={{ width: (n / max) * 100 + "%" }} /></div>
            <b>{n}</b>
          </div>
        ))}
      </div>

      <h3>All items</h3>
      <div className="list">
        {items.map((i) => (
          <div key={i.id} className="row-card between">
            <span><a href={"#/item/" + i.id}><b>{i.title}</b></a> <small className="muted">· {i.type} · {i.status} · {i.reporter?.name}</small></span>
            <button className="btn ghost" onClick={() => confirm("Delete this report?") && deleteItem(i.id)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}
