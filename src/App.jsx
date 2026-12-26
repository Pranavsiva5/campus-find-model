import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./store.jsx";
import Home from "./Home.jsx";
import Board from "./Board.jsx";
import ReportForm from "./ReportForm.jsx";
import Dashboard from "./Dashboard.jsx";
import MyActivity from "./MyActivity.jsx";
import ItemPage from "./ItemPage.jsx";
import Login from "./Login.jsx";
import { timeAgo } from "./utils.js";

const PATH = { home: "/", board: "/board", report: "/report", mine: "/mine", dashboard: "/dashboard", login: "/login" };
const PROTECTED = ["/report", "/mine", "/dashboard"];

function useRoute() {
  const [r, setR] = useState(location.hash.slice(1) || "/");
  useEffect(() => {
    const f = () => setR(location.hash.slice(1) || "/");
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return r;
}

function Bell({ go }) {
  const { myNotes, markNotesRead } = useApp();
  const [open, setOpen] = useState(false);
  const notes = myNotes();
  const unread = notes.filter((n) => !n.read).length;
  return (
    <div className="bell">
      <button
        className="icon-btn"
        aria-label="Notifications"
        onClick={() => {
          setOpen(!open);
          if (open) markNotesRead();
        }}
      >
        🔔{unread > 0 && <span className="badge">{unread}</span>}
      </button>
      {open && (
        <div className="dropdown">
          {notes.length === 0 && <p className="muted pad">No notifications yet.</p>}
          {notes.slice(0, 8).map((n) => (
            <a key={n.id} className={"note " + (n.read ? "" : "unread")} href={"#/item/" + n.itemId} onClick={() => { markNotesRead(); setOpen(false); }}>
              <div>{n.text}</div>
              <small className="muted">{timeAgo(n.createdAt)}</small>
            </a>
          ))}
          <button className="link pad" onClick={() => { markNotesRead(); setOpen(false); go("mine"); }}>
            View all activity →
          </button>
        </div>
      )}
    </div>
  );
}

function Logo({ go }) {
  const [ok, setOk] = useState(true);
  return (
    <div className="brand" onClick={() => go("home")}>
      {ok ? (
        <img className="brand-img" src="/logo.png" alt="Rathinam" onError={() => setOk(false)} />
      ) : (
        <>
          <span className="logo">IZ</span>
          <div>
            <strong>Campus Lost &amp; Found</strong>
            <small>Rathinam</small>
          </div>
        </>
      )}
    </div>
  );
}

function Shell() {
  const { user, isStaff, logout, dark, toggleDark, t, lang, setLang } = useApp();
  const full = useRoute();
  const [route, qs = ""] = full.split("?");
  const query = new URLSearchParams(qs);

  const go = (v) => {
    location.hash = PATH[v] || v;
    window.scrollTo(0, 0);
  };

  const nav = [
    ["/", t("home")],
    ["/board", t("board")],
    ["/report", isStaff ? t("post") : t("report")],
    ...(user ? [["/mine", t("mine")]] : []),
    ...(isStaff ? [["/dashboard", t("dashboard")]] : []),
  ];

  let page;
  if (PROTECTED.includes(route) && !user) page = <Login done={() => {}} note="Please login to continue." />;
  else if (route === "/") page = <Home go={go} />;
  else if (route === "/board") page = <Board zone={query.get("zone")} />;
  else if (route === "/report") page = <ReportForm go={go} />;
  else if (route === "/mine") page = <MyActivity go={go} />;
  else if (route === "/dashboard") page = isStaff ? <Dashboard /> : <p className="empty">Staff access only.</p>;
  else if (route === "/login") page = <Login done={() => go("home")} />;
  else if (route.startsWith("/item/")) page = <ItemPage id={route.slice(6)} go={go} />;
  else page = <p className="empty">Page not found.</p>;

  return (
    <div className={"app" + (route === "/" ? " home-page" : "")}>
      <header className="header">
        <Logo go={go} />
        <nav>
          {nav.map(([p, label]) => (
            <a key={p} href={"#" + p} className={"nav-btn " + (route === p ? "active" : "")}>{label}</a>
          ))}
        </nav>
        <div className="right">
          <button className="icon-btn" onClick={() => setLang(lang === "en" ? "ta" : "en")} aria-label="Language">
            {lang === "en" ? "த" : "EN"}
          </button>
          <button className="icon-btn" onClick={toggleDark} aria-label="Toggle theme">{dark ? "☀️" : "🌙"}</button>
          {user && <Bell go={go} />}
          {user ? (
            <button className="btn ghost" onClick={() => { logout(); go("home"); }}>{user.name} · {t("logout")}</button>
          ) : (
            <button className="btn" onClick={() => go("login")}>{t("login")}</button>
          )}
        </div>
      </header>

      <main className={route === "/" ? "" : "container"}>{page}</main>

      <footer className="footer">© Rathinam College · Campus Lost &amp; Found · Demo build (data stored in your browser)</footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
