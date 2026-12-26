import { createContext, useContext, useEffect, useState } from "react";
import { seed } from "./seed.js";
import { findMatches } from "./match.js";
import { DICT } from "./i18n.js";

const KEY = "iz-lostfound-v4";
const STAFF_PIN = "1234"; // demo only - move to a real backend for production
const MAX_CLAIMS_PER_ITEM = 2;
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const uid = () => Math.random().toString(36).slice(2, 10);
const note = (userId, text, itemId) => ({ id: uid(), userId, text, itemId, read: false, createdAt: Date.now() });

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.items) return raw;
  } catch {}
  return { items: seed(), claims: [], notes: [], user: null, dark: false, lang: "en" };
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(load);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* storage full - ignore */
    }
    document.documentElement.dataset.theme = db.dark ? "dark" : "light";
  }, [db]);

  // Real-time sync between browser tabs (keeps each tab's own login)
  useEffect(() => {
    const h = (e) => {
      if (e.key === KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue);
          setDb((p) => ({ ...next, user: p.user }));
        } catch {}
      }
    };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);

  const toast = (m) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(""), 2600);
  };

  const staffNote = (u) => u.role === "staff";

  const api = {
    ...db,
    isStaff: db.user?.role === "staff",
    toast,
    t: (k) => DICT[db.lang]?.[k] ?? DICT.en[k] ?? k,
    setLang: (lang) => setDb((p) => ({ ...p, lang })),

    login(name, role, extra) {
      if (role === "staff" && extra !== STAFF_PIN) return "Wrong staff PIN (demo PIN is 1234)";
      if (!name.trim()) return "Please enter your name";
      if (role === "student" && !extra.trim()) return "Please enter your roll number";
      const id = role === "staff" ? "staff-" + name.trim().toLowerCase().replace(/\s+/g, "") : extra.trim().toUpperCase();
      setDb((p) => ({ ...p, user: { id, name: name.trim(), role } }));
      return null;
    },
    logout: () => setDb((p) => ({ ...p, user: null })),
    toggleDark: () => setDb((p) => ({ ...p, dark: !p.dark })),

    addItem(data) {
      const id = uid();
      setDb((p) => {
        const item = {
          ...data,
          id,
          status: "open",
          createdAt: Date.now(),
          reporter: { id: p.user.id, name: p.user.name },
        };
        const notes = [...p.notes];
        const pool = p.items.filter((i) => i.type !== item.type && i.status === "open");
        const ms = findMatches(item, pool, 50);
        if (item.type === "lost" && ms.length)
          notes.unshift(note(p.user.id, `${ms.length} possible match(es) already on the board for "${item.title}"`, id));
        if (item.type === "found")
          ms.forEach((m) =>
            notes.unshift(note(m.item.reporter.id, `A found item may match your lost "${m.item.title}" (${m.score}% match)`, id))
          );
        return { ...p, items: [item, ...p.items], notes };
      });
      toast("Report submitted ✅");
      return id;
    },

    deleteItem: (id) => {
      setDb((p) => ({ ...p, items: p.items.filter((i) => i.id !== id) }));
      toast("Item deleted");
    },

    submitClaim(itemId, answer, message) {
      const used = db.claims.filter((c) => c.itemId === itemId && c.claimant.id === db.user.id).length;
      if (used >= MAX_CLAIMS_PER_ITEM) {
        toast("Claim limit reached for this item");
        return false;
      }
      setDb((p) => {
        const item = p.items.find((i) => i.id === itemId);
        const claim = {
          id: uid(), itemId, claimant: { id: p.user.id, name: p.user.name },
          answer, message, status: "pending", createdAt: Date.now(), messages: [],
        };
        return {
          ...p,
          claims: [claim, ...p.claims],
          notes: [note("staff", `New claim on "${item.title}" by ${p.user.name}`, itemId), ...p.notes],
        };
      });
      toast("Claim submitted ✅");
      return true;
    },

    decideClaim(claimId, approve) {
      setDb((p) => {
        const claim = p.claims.find((c) => c.id === claimId);
        const item = p.items.find((i) => i.id === claim.itemId);
        const claims = p.claims.map((c) => {
          if (c.id === claimId) return { ...c, status: approve ? "approved" : "rejected", decidedAt: Date.now() };
          if (approve && c.itemId === claim.itemId && c.status === "pending") return { ...c, status: "rejected", decidedAt: Date.now() };
          return c;
        });
        const items = p.items.map((i) => (approve && i.id === claim.itemId ? { ...i, status: "claimed" } : i));
        const text = approve
          ? `Your claim on "${item.title}" was approved. Collect it from the security desk with your ID.`
          : `Your claim on "${item.title}" was rejected. Contact the desk if you think this is a mistake.`;
        return { ...p, claims, items, notes: [note(claim.claimant.id, text, item.id), ...p.notes] };
      });
      toast(approve ? "Claim approved" : "Claim rejected");
    },

    addClaimMessage(claimId, text) {
      if (!text.trim()) return;
      setDb((p) => {
        const claim = p.claims.find((c) => c.id === claimId);
        const me = p.user;
        const msg = { role: me.role, name: me.name, text: text.trim(), at: Date.now() };
        const claims = p.claims.map((c) => (c.id === claimId ? { ...c, messages: [...(c.messages || []), msg] } : c));
        const target = staffNote(me) ? claim.claimant.id : "staff";
        return { ...p, claims, notes: [note(target, `New message on a claim from ${me.name}`, claim.itemId), ...p.notes] };
      });
    },

    markReturned(id) {
      setDb((p) => ({ ...p, items: p.items.map((i) => (i.id === id ? { ...i, status: "resolved", resolvedAt: Date.now() } : i)) }));
      toast("Marked as returned 🎉");
    },

    myNotes() {
      const me = db.user;
      if (!me) return [];
      return db.notes.filter((n) => n.userId === me.id || (me.role === "staff" && n.userId === "staff"));
    },
    markNotesRead() {
      const me = db.user;
      if (!me) return;
      setDb((p) => ({
        ...p,
        notes: p.notes.map((n) => (n.userId === me.id || (me.role === "staff" && n.userId === "staff") ? { ...n, read: true } : n)),
      }));
    },
    resetDemo: () => setDb((p) => ({ items: seed(), claims: [], notes: [], user: p.user, dark: p.dark, lang: p.lang })),
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      {toastMsg && <div className="toast">{toastMsg}</div>}
    </Ctx.Provider>
  );
}
