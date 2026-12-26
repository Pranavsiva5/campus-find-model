import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useApp } from "./store.jsx";
import { StatusPill } from "./Board.jsx";
import { findMatches } from "./match.js";
import { timeAgo } from "./utils.js";
import Photo from "./Photo.jsx";

export function ClaimThread({ claim }) {
  const { addClaimMessage } = useApp();
  const [text, setText] = useState("");
  const send = () => {
    addClaimMessage(claim.id, text);
    setText("");
  };
  return (
    <div className="thread">
      {(claim.messages || []).map((m, i) => (
        <div key={i} className={"bubble " + m.role}>
          <b>{m.name}</b> <span>{m.text}</span> <small>{timeAgo(m.at)}</small>
        </div>
      ))}
      <div className="row nowrap">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Write a message…" />
        <button className="btn ghost" onClick={send}>Send</button>
      </div>
    </div>
  );
}

export default function ItemPage({ id, go }) {
  const { items, claims, user, isStaff, submitClaim, markReturned, toast } = useApp();
  const item = items.find((i) => i.id === id);
  const [answer, setAnswer] = useState("");
  const [msg, setMsg] = useState("");
  const [qr, setQr] = useState("");

  useEffect(() => {
    if (!item) return;
    const url = location.href.split("#")[0] + "#/item/" + item.id;
    QRCode.toDataURL(url, { width: 200, margin: 1 }).then(setQr).catch(() => {});
  }, [item?.id]);

  if (!item) return <p className="empty">This report no longer exists. <a href="#/board">Back to board</a></p>;

  const pool = items.filter((i) => i.type !== item.type && i.status === "open");
  const matches = findMatches(item, pool);
  const itemClaims = claims.filter((c) => c.itemId === item.id);
  const myClaims = itemClaims.filter((c) => c.claimant.id === user?.id);
  const canClaim = item.type === "found" && item.status === "open" && user && !isStaff && myClaims.length < 2 && !myClaims.some((c) => c.status === "pending");

  const timeline = [
    { at: item.createdAt, text: `${item.type === "lost" ? "Reported lost" : "Handed in"} by ${item.reporter?.name}` },
    ...itemClaims.filter((c) => isStaff || c.claimant.id === user?.id).flatMap((c) => [
      { at: c.createdAt, text: `Claim submitted by ${c.claimant.name}` },
      ...(c.decidedAt ? [{ at: c.decidedAt, text: `Claim ${c.status}` }] : []),
    ]),
    ...(item.resolvedAt ? [{ at: item.resolvedAt, text: "Returned to owner 🎉" }] : []),
  ].sort((a, b) => a.at - b.at);

  return (
    <div className="item-page">
      <a href="#/board" className="link">← Back to board</a>
      <div className="detail">
        <div>
          <Photo key={item.id} item={item} className="hero-img" />
          <div className="row">
            <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(location.href).then(() => toast("Link copied 🔗"))}>🔗 Share link</button>
            {isStaff && item.type === "found" && <button className="btn ghost" onClick={() => window.print()}>🖨 Print tag</button>}
          </div>
        </div>

        <div>
          <div className="between">
            <h2 style={{ margin: 0 }}>{item.title}</h2>
            <StatusPill status={item.status} />
          </div>
          <p className="muted">📍 {item.location} · {item.date} · {item.category} · {item.color}</p>
          <p>{item.description || "No description."}</p>

          <h3>Timeline</h3>
          <ul className="timeline">
            {timeline.map((e, i) => <li key={i}><span>{e.text}</span> <small className="muted">{timeAgo(e.at)}</small></li>)}
          </ul>

          {matches.length > 0 && (
            <>
              <h3>{item.type === "lost" ? "Possible found matches" : "Possibly belongs to"}</h3>
              <div className="matches">
                {matches.map((m) => (
                  <a key={m.item.id} className="match" href={"#/item/" + m.item.id}>
                    <span><b>{m.item.title}</b> <small className="muted">{m.item.location}</small></span>
                    <span className="score-chip">{m.score}%</span>
                  </a>
                ))}
              </div>
            </>
          )}

          {item.type === "found" && (
            <div className="callout">
              {!user && <p>Is this yours? <a href="#/login">Login</a> to submit a claim.</p>}
              {isStaff && (
                <>
                  <p className="muted">Staff view · {itemClaims.length} claim(s). Approve or reject in the <a href="#/dashboard">dashboard</a>.</p>
                  {item.status === "claimed" && <button className="btn" onClick={() => markReturned(item.id)}>Mark returned</button>}
                </>
              )}
              {myClaims.map((c) => (
                <div key={c.id}>
                  <p>Your claim: <span className={"pill " + c.status}>{c.status}</span></p>
                  <ClaimThread claim={c} />
                </div>
              ))}
              {canClaim && (
                <>
                  <strong>Claim this item</strong>
                  <label>{item.question}</label>
                  <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your answer" />
                  <label>Anything else to prove ownership? (optional)</label>
                  <textarea rows="2" value={msg} onChange={(e) => setMsg(e.target.value)} />
                  <button className="btn" disabled={!answer.trim()} onClick={() => submitClaim(item.id, answer.trim(), msg.trim()) && (setAnswer(""), setMsg(""))}>
                    Submit claim
                  </button>
                </>
              )}
              {user && !isStaff && myClaims.length >= 2 && item.status === "open" && <p className="muted">You've used both claim attempts for this item. Please visit the desk.</p>}
            </div>
          )}
        </div>
      </div>

      <div className="print-tag">
        <h1>FOUND ITEM</h1>
        <h2>{item.title}</h2>
        <p>{item.location} · {item.date}</p>
        {qr && <img src={qr} alt="QR" />}
        <p>Scan to claim · Rathinam College Lost &amp; Found</p>
      </div>
    </div>
  );
}
