// Campus zones for the interactive SVG map (viewBox 0 0 600 360). Edit to match your real campus.
export const ZONES = [
  { id: "Library", x: 20, y: 20, w: 150, h: 100 },
  { id: "Main Block", x: 190, y: 20, w: 220, h: 100 },
  { id: "Student Union", x: 430, y: 20, w: 150, h: 100 },
  { id: "Canteen", x: 20, y: 140, w: 150, h: 80 },
  { id: "Exam Hall B", x: 190, y: 140, w: 220, h: 80 },
  { id: "Auditorium", x: 430, y: 140, w: 150, h: 80 },
  { id: "Sports Ground", x: 20, y: 240, w: 390, h: 100 },
  { id: "Bus Bay", x: 430, y: 240, w: 150, h: 100 },
];

export const zoneOf = (loc) => {
  const l = (loc || "").toLowerCase();
  return ZONES.find((z) => l.includes(z.id.toLowerCase()))?.id || null;
};
