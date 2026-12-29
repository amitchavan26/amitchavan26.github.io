# Amit Chavan · Portfolio

React and Vite source for [amitchavan26.dev](https://amitchavan26.dev/). Edit `src/content.json` to update the portfolio copy and Open Graph metadata.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`. Open the local URL printed by Vite.

## Check the production build

Run `npm run build`, then `npm run preview`. Check the preview and confirm that `dist/CNAME` contains `amitchavan26.dev`. Keep the domain file in `public/CNAME`. Vite copies it into the build.

## GitHub Pages

Before the first release, check **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source. Keep the custom domain set to `amitchavan26.dev` and retain the existing DNS records.

Each push to `main` triggers `.github/workflows/deploy.yml`. It runs `npm ci` and `npm run build`, then publishes only `dist/` to GitHub Pages. Pushes to `redesign` do not deploy. Check **Actions → Deploy portfolio to GitHub Pages** for the deployment result.
