# Memory Chibwe — Portfolio

Dark, animated, single-page portfolio (plain HTML/CSS/JS, no build step).
Live: https://memory3333.github.io/portfolio/

## Run locally
Open `index.html`, or serve the folder (for example `python -m http.server`) and visit http://localhost:8000.

## Update the live site
```
git add .
git commit -m "Update portfolio"
git push
```
GitHub Pages rebuilds in about a minute.

## Customise
- Content: `index.html`
- Colours: CSS variables at the top of `style.css`
- Photo: replace `photo.jpg` (square image works best)
- LinkedIn: replace the LinkedIn link in the sidebar with her exact profile URL
- Link preview (WhatsApp, LinkedIn, X): the `og:` tags at the top of `index.html`
