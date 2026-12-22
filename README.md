# Apartment Planner 3D

A 3D model and floor plan of a whole apartment, with its final kitchen, built-in cabinets and furniture. Built with React Three Fiber.
It shows the installation plan (outlets, water, lights) and has a person you can walk around.

## Run

```bash
npm install
npm run dev -- --host
```

Open the local URL on desktop, or the Network URL on your phone.

Checks: `npx tsc -b`, `npx oxlint`, `npx vitest run`.

## Controls

- **Walls**: Low, Half or Full, in the bar at the bottom.
- **Outlets**: the installation plan, in 3D and in the floor plan.
- **Walk**: click the floor, double-click to run, or use WASD / arrow keys (Shift runs).
- **Doors and drawers**: double-click to open.
- **Furniture**: click a piece for its sizes; the desk also goes up and down, and the wardrobe and the hall cabinet open. Hide it all under View → Show.

## Structure

| Folder | Contents |
| --- | --- |
| `src/model/` | Measurements and geometry in millimetres, no React |
| `src/state/` | Settings store, saved in the browser |
| `src/scene/` | 3D view: flat, fixtures, kitchen, furniture, person, camera |
| `src/plan/` | 2D floor plan |
| `src/ui/` | Menu, panels and the bottom bar |
| `docs/` | Plans, Oresi order and render, material sample, photos, purchase and installer notes |

Most edits go to one of these:

- [`src/model/room.ts`](src/model/room.ts): walls, windows and doors
- [`src/model/kitchen.ts`](src/model/kitchen.ts): kitchen cabinets and appliances
- [`src/model/fixtures.ts`](src/model/fixtures.ts): bathroom, radiators and other permanent parts
- [`src/model/furniture.ts`](src/model/furniture.ts): furniture of every room and the loggia, with its places
- [`src/model/installations.ts`](src/model/installations.ts): outlets, switches, water and lights

## Deploy to GitHub Pages

Live build: [sindelarpetr.github.io/kitchen-oresi](https://sindelarpetr.github.io/kitchen-oresi/)

On every push to `main`, [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds with
`base: /<repo-name>/` and publishes to GitHub Pages. The repo needs
**Settings → Pages → Source: GitHub Actions**.

Local check with the Pages base path (PowerShell):

```powershell
$env:VITE_BASE_PATH="/kitchen-oresi/"; npm run build; npm run preview
```
