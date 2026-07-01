# PT. Julung Wangi — Landing Page Redesign

Premium maritime-safety landing page for **PT. Julung Wangi** with the **Nakhoda AI** assistant (branded on top of DeepSeek — vendor name never exposed to end users).

Built by **Syntegra Indonesia** as a pitch demo.

---

## Stack

- Single-file `public/index.html` (Tailwind CDN + Alpine.js + Fraunces/Inter)
- Tiny Express proxy for the AI chat (`server.js`)
- Zero build step — deploy as-is

## Local run

```bash
npm install
cp .env.example .env
# paste your DeepSeek key into .env
npm start
```

Open http://localhost:3000

## Environment variables

| Var | Default | Notes |
|---|---|---|
| `DEEPSEEK_API_KEY` | — | **Required.** Get from https://platform.deepseek.com |
| `DEEPSEEK_MODEL` | `deepseek-chat` | Use `deepseek-chat` (fast, cheap) or `deepseek-reasoner` |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com/v1` | OpenAI-compatible endpoint |
| `PORT` | `3000` | Railway sets this automatically |

## Health check

```
GET /api/health
→ { "status": "ok", "ready": true }
```

## Deploy to Railway

1. `git init && git add . && git commit -m "initial"`
2. Push to a new GitHub repo
3. New Railway project → Deploy from GitHub → pick repo
4. Add env var: `DEEPSEEK_API_KEY`
5. Railway auto-detects Node (see `railway.json`), auto-assigns public URL

## Sections

- Sticky glass nav + mobile menu
- Full-bleed hero with dual CTA (WhatsApp + Nakhoda AI)
- Trust marquee (BKI, Dishub, BTKP)
- 3 service cards (ILR, Life Boat, CO₂)
- "Kenapa Julung Wangi" stat block
- Documentation gallery (9 real field photos)
- 5-office interactive tabs with Google Maps links
- Captain Johan testimonial
- 3-article preview
- Contact block with WhatsApp as primary CTA
- Full footer with all 5 addresses
- Floating **Nakhoda AI** chatbot (bottom-right)

## Nakhoda AI

The chatbot's system prompt (in `server.js`) contains all services, all 5 office addresses, contact info, certifications. It responds in Bahasa Indonesia by default, switches to English if the user does, and never quotes prices — always defers to WhatsApp for official quotes.

**Vendor name (DeepSeek) is never exposed** — the bot introduces itself as "Nakhoda AI".

## Notes on assets

All images are hotlinked from `julungwangi.com` for the demo. Before shipping to the client, mirror them to your own CDN (or their new host) to avoid dependence on their WordPress uploads folder.
