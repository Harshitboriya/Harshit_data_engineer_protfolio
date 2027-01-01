# Harshit Boriya — Data Engineer Portfolio

Existing React 18 + Vite portfolio. Portfolio content is maintained in `public/data.json`; replace `public/harshit.jfif` and `public/resume.pdf` to update the profile photo or resume.

## Run locally

Requires Node.js 18 or newer:

```powershell
npm install
npm run dev
```

## Build and preview

```powershell
npm run build
npm run preview
```

## GitHub Pages deployment

Vite is configured for the repository path `/Harshit_data_engineer_protfolio/`. The GitHub Actions workflow builds the app and deploys `dist` when changes are pushed to `main` or `master`.

1. Push this project to `https://github.com/Harshitboriya/Harshit_data_engineer_protfolio`.
2. In the repository, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Open **Actions** and wait for **Deploy portfolio to GitHub Pages** to complete.
5. Visit <https://harshitboriya.github.io/Harshit_data_engineer_protfolio/>.

After the initial setup, pushes to the deployment branch trigger a new build and deployment automatically.

## Interactive demos and data

- “Ask about Harshit” uses keyword matching against `public/data.json`; no external AI service or API key is used.
- Architecture diagrams, pipeline builder, SQL view, and monitoring metrics are demonstrations. They do not connect to a production data platform or execute real jobs or SQL.
- Update verified personal information in `public/data.json`; avoid adding unverified metrics or experience.
