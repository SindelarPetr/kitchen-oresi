# Kitchen Planner 3D

Single-purpose React Three Fiber app for planning and visualising one hardcoded kitchen.

## Run

```bash
npm install
npm run dev -- --host
```

Open the local URL on desktop, or the Network URL on your phone.

## Edit the kitchen

Layout lives in data files — prompt-driven edits go here:

- [`src/data/room.ts`](src/data/room.ts) — room size, windows, door, sockets, furniture
- [`src/data/kitchen.ts`](src/data/kitchen.ts) — wall runs and modules
- [`src/data/lighting.ts`](src/data/lighting.ts) — ceiling spot and pendant circuits
- [`src/catalog/`](src/catalog/) — reusable library of finishes, cabinets, appliances, etc.

Drop optional `.glb` models into [`public/models/`](public/models/) using the names in the README there.

## Deploy to GitHub Pages

Live Oresi build: [sindelarpetr.github.io/kitchen-oresi](https://sindelarpetr.github.io/kitchen-oresi/)

This repo includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). On every push to `main` it builds with `base: /<repo-name>/` and publishes to GitHub Pages.

1. Push to the GitHub repository (e.g. `kitchen-oresi`).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. After the workflow finishes, the site is at  
   `https://<your-user>.github.io/<repo-name>/`.

Local check with the Pages base path:

```bash
# PowerShell
$env:VITE_BASE_PATH="/kitchen-oresi/"; npm run build; npm run preview
```
