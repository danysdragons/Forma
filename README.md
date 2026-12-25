# Forma

[Open the motion playground](https://danysdragons.github.io/Forma/)

In Safari on iPad, tap Share → Add to Home Screen for quick access. Tap the speaker to turn on sound. Generations are stored in the current browser on this device. A Home Screen installation may use separate storage.

## Update from iPad

1. Open [docs](https://github.com/danysdragons/Forma/tree/main/docs) in Safari. Choose [app.js](docs/app.js) for motion and colors, [style.css](docs/style.css) for layout, or [index.html](docs/index.html) for controls.
2. Tap the pencil to edit. Select **Commit changes**, enter a summary and commit to **main**. If using a pull request, merge it into main.
3. Check [Actions](https://github.com/danysdragons/Forma/actions) for the Pages build. After it succeeds, reload the app in Safari.

GitHub Pages publishes the /docs folder from main. Keep asset paths relative to support the /Forma/ project URL. No build tools are required.

## Develop locally

Run `python3 -m http.server 3000 --directory docs` and open http://localhost:3000.
