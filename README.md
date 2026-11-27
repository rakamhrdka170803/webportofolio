# Arbian Rijal Athillah — Personal Portfolio

Single-page Neo Brutalist portfolio built with plain HTML, CSS, and vanilla JavaScript (`index.html`, `style.css`, `script.js`, and `assets/`).

## Local Preview

Open `index.html` directly in a browser, or run any static file server from the project root:

```bash
npx serve .
```

## Deploy to Vercel

### Option 1: Vercel CLI
1. Install the Vercel CLI if you don't have it yet:
   ```bash
   npm i -g vercel
   ```
2. Run deploy from the project root:
   ```bash
   vercel
   ```
3. Follow the prompts (accept the default settings—no build command or framework preset is needed for static HTML/CSS/JS).
4. To deploy to production:
   ```bash
   vercel --prod
   ```

### Option 2: Vercel Dashboard (Git)
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep **Framework Preset** as `Other`, leave **Build Command** empty, and set **Output Directory** to `.` (or leave default).
4. Click **Deploy**.
