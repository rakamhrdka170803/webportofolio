# Arbian Rijal Athillah — Paper Collage Zine Portfolio

Multi-page static personal portfolio built with plain HTML, CSS, vanilla JavaScript, and GSAP + ScrollTrigger (via cdnjs). Styled in a Paper Collage Zine aesthetic with paper `#F4F4F1`, ink `#141414`, and electric yellow `#FFD60A` accent.

## File Structure
```text
.
├── index.html
├── style.css
├── script.js
├── vercel.json
├── README.md
├── experience/
│   ├── kopi-ladju.html
│   └── berkemah.html
├── projects/
│   ├── kopi-ladju-social-media.html
│   ├── running-event.html
│   ├── berkemah-paid-class.html
│   ├── ai-content-creation.html
│   ├── artha-finance.html
│   └── content-creator-collaborations.html
└── assets/
    ├── face-illustration.png
    ├── body-cutout.png
    ├── closeup-cutout.png
    ├── exp1.webp, exp2.webp
    ├── project1.webp .. project5.webp, project-event.webp
    ├── ig1.jpg .. ig4.jpg, tt1.jpg, tt2.jpg, feed1.jpg, feed2.jpg
    ├── jersey1.jpg, jersey2.jpg, vibecoding-opening.jpg, prompt1.jpg, prompt2.jpg
    └── Certificate.pdf
```

## Deploy to Vercel
1. `vercel.json` sets `"cleanUrls": true` so `/experience/kopi-ladju` and `/projects/artha-finance` resolve cleanly without `.html`.
2. Push to GitHub and import into [vercel.com/new](https://vercel.com/new) (Framework Preset: `Other`, empty Build Command, Output Directory: `.`), **or**
3. Run `npx vercel --prod` from the project root.
