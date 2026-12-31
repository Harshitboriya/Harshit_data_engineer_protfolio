# Harshit Boriya – Portfolio (React + Vite)

## Run locally (Node.js 18 or newer)
    npm install
    npm run dev        # open the URL shown, usually http://localhost:5173

## Edit content
All text is in `public/data.json`. Replace `public/resume.pdf` to update the download.

## Push to GitHub
Create an empty repository named `portfolio` on GitHub, then:

    git init
    git add .
    git commit -m "Portfolio website"
    git branch -M main
    git remote add origin https://github.com/Harshitboriya/portfolio.git
    git push -u origin main

## Deploy (Vercel)
1. Sign in at vercel.com with GitHub.
2. Add New > Project > import `portfolio`.
3. Keep the detected Vite settings and click Deploy.
4. Share the link with recruiters. Each later `git push` redeploys the site.

Netlify also works: build command `npm run build`, publish folder `dist`.
