# BFHL — Node Hierarchy Explorer

SRM Full Stack Engineering Challenge · Round 1

## 🚀 Quick Start

```bash
npm install
npm start
# → http://localhost:3000
```

For development with auto-reload:
```bash
npm run dev
```

## ⚠️ Before Submission

Open `server.js` and update the `IDENTITY` object at the top:

```js
const IDENTITY = {
  user_id: "yourname_ddmmyyyy",    
  email_id: "your@college.edu",
  college_roll_number: "21CSXXXX",
};
```

## 📡 API

**POST /bfhl**
```json
{ "data": ["A->B", "A->C", "B->D"] }
```

## 🌐 Deploy to Vercel

```bash
npm i -g vercel
vercel
```

## 🌐 Deploy to Render

1. Push to GitHub
2. New Web Service → connect repo
3. Build: `npm install`, Start: `npm start`
4. Set `PORT` env var if needed (Render injects it automatically)

## Project Structure

```
├── server.js          # Express server + identity config
├── src/
│   └── bfhl.js        # All processing logic (validation, graph, cycles, depth)
├── public/
│   └── index.html     # Frontend SPA
├── vercel.json        # Vercel deployment config
└── package.json
```
