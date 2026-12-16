# 1688.bible

A conversation kept to the Bible. People ask about books, verses, people, history, and Christian living grounded in Scripture. Off-topic questions are declined.

The layout follows a quiet chat app: a collapsible sidebar, a centered composer on an empty screen, and a reading column once a conversation starts. The page is cream (`#F8F3F0`) with a soft navy glow, and the mark is a navy crown of thorns: thin branches woven into a ring.

## Develop

```bash
npm install
npm run dev
```

On Vercel, the AI Gateway authenticates with OIDC. Locally, copy `.env.example` to `.env.local` and set `AI_GATEWAY_API_KEY`. The model id lives in `lib/model.ts`.

Conversations for this first version stay in the browser’s `localStorage`.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run lint` — ESLint
