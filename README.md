# Wayfinder — Student Career & Skill Gap Atlas

An interactive web application where students enter their current skills, choose a dream career, and explore a live visual comparison of where they stand today versus where they want to go.

## Features

- **Current Skill Inventory & Presets**: Search and add from 40+ curated technical, design, data, and collaboration skills (or enter any custom skill), calibrate proficiency from Level 1 to Level 5, or load a starter student profile.
- **Current Position Diagnostic**: Automatically computes your standing level, weighted readiness percentage, strongest competency pillar, primary gap pillar, and best current career fit.
- **Visual Comparison (6-Axis SVG Radar + Benchmark Matrix)**:
  - Interactive six-pillar radar chart overlaying your current profile against target career benchmarks and projected milestone progress.
  - Clickable radar axes and skill-by-skill benchmark bars showing exact level gaps (`Missing`, `Needs Depth`, `Target Met`, or `Ahead`).
- **Adaptive Learning Journey & Progress Tracker**: Phased milestones tailored to your actual skill gaps, complete with GitHub capstone project ideas, estimated study hours, and interactive progress checkboxes saved to `localStorage`.
- **Potential Career Options Explorer**: Ranks 10 distinct career tracks by live compatibility with your current skills and overlap with your chosen dream role.
- **Markdown Roadmap Export**: Export your personalized roadmap as a clean `.md` checklist ready for your GitHub repository or Notion workspace.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide React** icons

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run build
npm run preview
```

## Push to GitHub & Deploy

```bash
git init
git add .
git commit -m "Initial commit: Wayfinder student career atlas"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Because Wayfinder runs 100% client-side with zero required API keys or secrets, you can deploy the `dist/` build directly to **GitHub Pages**, **Vercel**, or **Netlify**.
