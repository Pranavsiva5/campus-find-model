import { useApp } from "./store.jsx";
import { ItemCard } from "./Board.jsx";
import CampusMap from "./CampusMap.jsx";
import Photo from "./Photo.jsx";
import { zoneOf } from "./campus.js";

export default function Home({ go }) {
  const { items, t } = useApp();
  const reunited = items.filter((i) => i.status === "resolved").length;
  const open = items.filter((i) => i.status === "open").length;
  const found = items.filter((i) => i.type === "found" && i.status === "open");
  const recent = found.slice(0, 3);
  const polaroids = found.slice(0, 2);
  const ticker = found.slice(0, 8);
  const heat = {};
  items.filter((i) => i.status === "open").forEach((i) => {
    const z = zoneOf(i.location);
    if (z) heat[z] = (heat[z] || 0) + 1;
  });

  return (
    <>
      <section className="hero2">
        <div className="hero2-in">
          <div>
            <span className="eyebrow">Campus Connect</span>
            <h1>
              {t("h1a")} <span className="grad">{t("h1b")}</span>
            </h1>
            <p className="lead">{t("heroSub2")}</p>
            <div className="row">
              <button className="btn big" onClick={() => go("report")}>{t("reportLost")}</button>
              <button className="btn big light" onClick={() => go("board")}>{t("browseFound")}</button>
            </div>
            <div className="hstats">
              <div><b>{reunited}</b><span>{t("reunited")}</span></div>
              <div><b>{open}</b><span>{t("openBoard")}</span></div>
              <div><b>{items.length}</b><span>{t("total")}</span></div>
              <div><b>24/7</b><span>Reporting</span></div>
            </div>
          </div>

          <div className="polaroids">
            {polaroids.map((i, k) => (
              <a key={i.id} href={"#/item/" + i.id} className={"pol p" + k}>
                <div className="pol-img"><Photo key={i.id} item={i} /></div>
                <small>RECENTLY FOUND</small>
                <b>{i.title}</b>
                <span>{i.location}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {ticker.length > 0 && (
        <div className="ticker">
          <div className="ticker-track">
            {[...ticker, ...ticker].map((i, k) => (
              <a key={k} href={"#/item/" + i.id}>● {i.title} · {i.location}</a>
            ))}
          </div>
        </div>
      )}

      <div className="container">
        <section>
          <h2>{t("recent")}</h2>
          {recent.length === 0 ? <p className="empty">Nothing found yet.</p> : <div className="grid">{recent.map((i) => <ItemCard key={i.id} item={i} />)}</div>}
        </section>

        <section>
          <h2>Where things go missing</h2>
          <p className="muted">Darker zones have more open reports. Click a zone to browse it.</p>
          <CampusMap heat={heat} onPick={(z) => z && go("/board?zone=" + encodeURIComponent(z))} />
        </section>

        <section>
          <h2>{t("how")}</h2>
          <div className="steps">
            {[
              ["1", "Report", "Describe what you lost with a photo, place on the map and date."],
              ["2", "Smart match", "We score every found item against your report and notify you on a good match."],
              ["3", "Verify", "Answer the staff's private question to prove the item is yours."],
              ["4", "Collect", "Once approved, pick it up from the security desk with your ID."],
            ].map(([n, ti, d]) => (
              <div className="step" key={n}>
                <span className="num">{n}</span>
                <h3>{ti}</h3>
                <p className="muted">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
