import { ZONES } from "./campus.js";

// Clickable campus map. `heat` = { zoneId: count } shades zones by activity.
export default function CampusMap({ selected, onPick, heat = {} }) {
  const max = Math.max(1, ...Object.values(heat));
  return (
    <svg viewBox="0 0 600 360" className="map" role="img" aria-label="Campus map">
      <rect x="0" y="0" width="600" height="360" rx="16" className="map-bg" />
      {ZONES.map((z) => {
        const n = heat[z.id] || 0;
        const sel = selected === z.id;
        return (
          <g key={z.id} className="zone" onClick={() => onPick && onPick(sel ? null : z.id)}>
            <rect
              x={z.x} y={z.y} width={z.w} height={z.h} rx="12"
              className={"zone-rect" + (sel ? " sel" : "")}
              style={n ? { fillOpacity: 0.25 + (0.65 * n) / max } : undefined}
            />
            <text x={z.x + z.w / 2} y={z.y + z.h / 2} textAnchor="middle" className="zone-label">{z.id}</text>
            {n > 0 && (
              <text x={z.x + z.w / 2} y={z.y + z.h / 2 + 22} textAnchor="middle" className="zone-count">{n} item{n > 1 ? "s" : ""}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
