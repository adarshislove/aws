# Stratus Desk

A mock cloud console for demos, built with the open-source [Cloudscape Design System](https://cloudscape.design) (React). All data is fake and lives in memory: no cloud account, no network calls, no bill. Data resets on reload.

Covers three mock services: object storage (buckets and objects), key-value tables (items as JSON) and message queues (send and poll).

## Run locally

```bash
npm install
npm run dev
```

## Push to your GitHub

Create an empty repo on github.com (for example `stratus-desk`), then:

```bash
git init
git add .
git commit -m "Add Stratus Desk mock console"
git branch -M main
git remote add origin https://github.com/<your-username>/stratus-desk.git
git push -u origin main
```

## Host it free (GitHub Pages)

In the repo go to Settings → Pages → Source: **GitHub Actions**. The included workflow builds and deploys on every push to `main`. Your demo will be at `https://<your-username>.github.io/stratus-desk/`.
