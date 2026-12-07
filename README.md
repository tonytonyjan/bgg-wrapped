# 2026 BGG Wrapped

A single-page **"Spotify Wrapped"–style** yearly board game retrospective powered by the BoardGameGeek XML API2 and deployed statically to GitHub Pages.

## Features
- **10 Interactive Story Slides**: Cover, Year at a Glance, #1 Most Played (by Plays & Hours + Top 5), Gamer Archetype & DNA, Weight Spectrum, Calendar Rhythm & Activity Grid, Top Locations, Collection & Milestones (H-Index, New-to-You, Owned vs. Borrowed), Designers & Eras, and a Shareable Summary Card.
- **CORS-Free PNG Export**: Featured game box art is cached locally into `public/images/games/` at build time so the **Download Summary Card (PNG)** button works reliably everywhere.
- **Zero Exposed Secrets**: `BGG_TOKEN` is only used at build time (`.env` locally, GitHub Secrets in Actions).

## Local Development

1. Copy `.env.example` to `.env` and set your `BGG_TOKEN`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Fetch BGG data and cache game art:
   ```bash
   pnpm fetch-data
   ```
4. Start the dev server:
   ```bash
   pnpm dev
   ```

## Deploying to GitHub Pages

1. Push this repository to GitHub (`.env` is gitignored).
2. Add your BGG Bearer token under **Settings → Secrets and variables → Actions** as `BGG_TOKEN`.
3. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Trigger the **Deploy BGG Wrapped to GitHub Pages** workflow (or push to `main`). It also refreshes automatically every Sunday.
