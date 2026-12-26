# IZ — Campus Lost & Found (Advanced)

React + Vite. No backend needed: data is stored in the browser (localStorage).

## Run in VS Code
```bash
npm install
npm run dev
```
Open the URL shown (usually http://localhost:5173).

## Demo logins
- Student: any name + any roll number (e.g. 21CS045)
- Staff: any name + PIN `1234`

## Features (v3)
- Hash routing with shareable item pages (#/item/ID), campus SVG map picker + hotspot heatmap
- Live duplicate detection while reporting, typo-tolerant search
- Claim chat between student and staff, 2-claim limit per item, item timeline
- QR code + printable tag for found items, English/Tamil switch, toasts, cross-tab sync
- Analytics: 14-day trend, avg time to return, unclaimed 30d+ alerts

## Features (v2)
- Student / staff roles; only staff can post found items
- Smart matching engine (category, colour, keywords, location, date) with % score
- Private verification question per found item; claim → staff approve/reject → pickup → resolved
- In-app notifications (bell) for matches and claim decisions
- Photo upload with auto-compression
- Search, filters, sort; dark mode
- Staff dashboard: stats, recovery rate, category chart, CSV export

## Next steps (production)
Replace `src/store.jsx` localStorage with Supabase/Firebase for real accounts, shared data and email/SMS alerts.
Move the staff PIN to real authentication.
