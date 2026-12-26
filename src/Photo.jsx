import { useState } from "react";

const ICON = {
  Electronics: "📱", Keys: "🔑", Bags: "🎒", "ID/Cards": "🪪",
  Accessories: "⌚", "Books/Notes": "📒", Clothing: "👕", Other: "📦",
};

// Shows the item's photo. If the file is missing, shows a clean icon tile instead of a broken image.
export default function Photo({ item, className = "" }) {
  const [bad, setBad] = useState(false);
  if (item.photo && !bad)
    return <img className={className} src={item.photo} alt={item.title} loading="lazy" onError={() => setBad(true)} />;
  return (
    <div className={"ph-fallback " + className}>
      <span>{ICON[item.category] || "📦"}</span>
    </div>
  );
}
