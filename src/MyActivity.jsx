import { useApp } from "./store.jsx";
import { StatusPill } from "./Board.jsx";
import { ClaimThread } from "./ItemPage.jsx";
import { timeAgo } from "./utils.js";

export default function MyActivity({ go }) {
  const { user, items, claims, myNotes, markNotesRead } = useApp();
  const notes = myNotes();

  const myItems = items.filter((i) => i.reporter?.id === user.id);
  const myClaims = claims.filter((c) => c.claimant.id === user.id);

  return (
    <>
      <h2>My activity</h2>

      <h3>My reports ({myItems.length})</h3>
      {myItems.length === 0 ? (
        <p className="empty">
          You haven't posted anything yet. <button className="link" onClick={() => go("report")}>Report an item →</button>
        </p>
      ) : (
        <div className="list">
          {myItems.map((i) => (
            <div key={i.id} className="row-card between">
              <span>
                <a href={"#/item/" + i.id}><b>{i.title}</b></a>{" "}
                <small className="muted">· {i.type} · {i.location} · {timeAgo(i.createdAt)}</small>
              </span>
              <StatusPill status={i.status} />
            </div>
          ))}
        </div>
      )}

      <h3>My claims ({myClaims.length})</h3>
      {myClaims.length === 0 ? (
        <p className="empty">You haven't claimed any item yet.</p>
      ) : (
        <div className="list">
          {myClaims.map((c) => {
            const it = items.find((i) => i.id === c.itemId);
            return (
              <div key={c.id} className="row-card col">
                <div className="between">
                  <span>
                    <a href={"#/item/" + c.itemId}><b>{it?.title || "Deleted item"}</b></a>{" "}
                    <small className="muted">{timeAgo(c.createdAt)}</small>
                  </span>
                  <span className={"pill " + c.status}>{c.status}</span>
                </div>
                <ClaimThread claim={c} />
              </div>
            );
          })}
        </div>
      )}

      <div className="between">
        <h3>Notifications ({notes.length})</h3>
        {notes.some((n) => !n.read) && (
          <button className="btn ghost" onClick={markNotesRead}>Mark all read</button>
        )}
      </div>
      {notes.length === 0 ? (
        <p className="empty">No notifications yet.</p>
      ) : (
        <div className="list">
          {notes.map((n) => (
            <a key={n.id} className={"row-card note " + (n.read ? "" : "unread")} href={"#/item/" + n.itemId}>
              <div>{n.text}</div>
              <small className="muted">{timeAgo(n.createdAt)}</small>
            </a>
          ))}
        </div>
      )}
    </>
  );
}
