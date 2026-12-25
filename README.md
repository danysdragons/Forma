# Forma

[Open Forma](https://danysdragons.github.io/Forma/) · [Live source files](https://github.com/danysdragons/Forma/tree/gh-pages) · [Deployment status](https://github.com/danysdragons/Forma/actions)

In Safari on iPad, tap Share → Add to Home Screen for quick access. Tap the speaker to turn on sound. Generations are saved locally in your browser. A Home Screen installation may have separate storage.

## Publish an update from iPad

GitHub Pages automatically publishes the root of **gh-pages** on every push to that branch. The docs folder on main is an initial snapshot. Changes to main will not go live.

1. Open the live [motion and sound code](https://github.com/danysdragons/Forma/edit/gh-pages/app.js), [styles](https://github.com/danysdragons/Forma/edit/gh-pages/style.css), or [HTML](https://github.com/danysdragons/Forma/edit/gh-pages/index.html) in Safari while signed into GitHub.
2. Edit, tap **Commit changes**, enter a summary and commit directly to **gh-pages**. For a pull request, merge into gh-pages.
3. Check [Actions](https://github.com/danysdragons/Forma/actions) for a green Pages deployment, then refresh Forma.

When using Codex, ask it to edit and push to the gh-pages branch of danysdragons/Forma. Keep asset paths relative so they work under /Forma/.

To run locally, check out gh-pages and run `python3 -m http.server 3000` at the repository root.
