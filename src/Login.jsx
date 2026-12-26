import { useState } from "react";
import { useApp } from "./store.jsx";

export default function Login({ done, note }) {
  const { login } = useApp();
  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [extra, setExtra] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const m = login(name, role, extra);
    if (m) setErr(m);
    else done();
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Welcome 👋</h2>
      {note && <p className="muted">{note}</p>}
      <div className="tabs">
        <button type="button" className={role === "student" ? "tab active" : "tab"} onClick={() => setRole("student")}>Student</button>
        <button type="button" className={role === "staff" ? "tab active" : "tab"} onClick={() => setRole("staff")}>Staff</button>
      </div>
      <label>Full name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <label>{role === "student" ? "Roll number" : "Staff PIN"}</label>
      <input
        type={role === "staff" ? "password" : "text"}
        value={extra}
        onChange={(e) => setExtra(e.target.value)}
        placeholder={role === "student" ? "e.g. 21CS045" : "Demo PIN: 1234"}
      />
      {err && <p className="error">{err}</p>}
      <button className="btn full">Continue</button>
      <p className="muted small">Browsing the board needs no login. Login is needed to report, claim and track items.</p>
    </form>
  );
}
