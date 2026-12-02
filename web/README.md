# C.U.T.Y. — cinematic engineering portfolio

React / TypeScript / Vite app using React Three Fiber, Drei, Three.js and GSAP. The experience remains frontend-only by default. An optional read-only status transport can display Raspberry/STM32 telemetry; it has no movement API. Robot source, GPIO, overlays and services are not managed by this frontend.

## Run

Requires Node.js 22.12+ or a compatible newer version:

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Open Vite's printed URL. On other shells use `npm` normally. Dependencies stay under `web/node_modules`.

```sh
npm run lint
npm test
npm run test:e2e
npm run build
npm run preview
```

Build performs strict TypeScript checking and outputs `dist/`. Browser tests use Edge on Windows or Playwright Chromium elsewhere; install Chromium in a project-local browser cache if needed. Do not open index.html with file://.

## The experience

A kinetic C.U.T.Y. typographic opening precedes a text-only hero, with Skip and reduced-motion bypass. The robot and exploration controls appear only in the second section, Meet C.U.T.Y.; the transition is clipped to that section so it cannot cover the first. Deep section links bypass the opening. One lazy homepage canvas persists throughout the story. A measured GSAP master timeline drives deterministic desktop/mobile camera poses without page-wide React scroll updates. Explicit exploration takes camera ownership; Escape restores the story.

Replay intro buttons in the hero and footer reopen the opening without reloading the page or remounting the model. Escape/Skip closes it and restores keyboard focus. With reduced motion, an explicitly requested replay shows static branding until closed. Letter masks include space for glyph overhang so the Y is not clipped; mobile animation tracking stays inside the viewport.

The interactive **V17 Nido November 6 revision** is rebuilt from the current CadQuery source and includes 113 named parts. Its measured camera cradle, three display/camera bars and current LCD component are in the actual GLB. The web scene preserves the GLB geometry and applies a presentation palette based on the current CAD render: warm white outer shells, orange accents, a black visor and a warm base; the original animated Python face is mapped onto the LCD glass. Explore supports orbit/pinch, presets, zoom/reset, wireframe, autorotation, inside/exploded views and clearly labeled head/arm motion demos. These are visual rigid-part simulations, not motor commands or proof of safe joint limits.

The assembly section now leads with the **November 6, 2026 printable Nido revision**, using the current author-provided front, back, side and X-ray renders. Its fit updates include the camera cradle and retaining bar, measured 5.8 mm display bars, a speaker pocket sized 35.4 × 25 × 5.5 mm and a battery drawer designed around the team's HM2202 pack envelope. Exact battery dimensions and camera lens-center position remain to be measured. The section downloads the matching 30 oriented STL parts, CadQuery source, dimensions and author report. Reported 0 static interferences and 34 poses are clearly attributed to the author and are not physical validation.

The interactive robot GLB now shares the November 6 enclosure geometry. The 18-step assembly image sequence remains an earlier assembly reference and is labeled accordingly.

PCB inspection retains native KiCad front/back pad selection, zoom/pan and electrical details. Its additional 3D mode uses **45 actual solids extracted from revised Nido CAD**. Purchased electronics are simplified mechanical envelopes, not a validated KiCad 3D component library. Orbit, front/back/isometric views, camera focus, hover and selection work. Holes/NT1 have no separately selectable solid, and four F1/F2 pad coordinates differ between the artifact and current KiCad by 3.4 mm in Y. Native electrical data is not replaced by this model.

The **build guide** section, after DSP, shows the 44-step assembly guide of the fixed version with its original illustrations: stage tabs, a step viewer with previous/next buttons and arrow keys, notes from the real build, code to copy and the electrical bring-up checks. Step text is bilingual; the illustrations keep their Spanish labels. It links to the offline interactive guide copied into `public/guides/armado/` and to the Markdown guides in `docs/guides/`.

Wiring defaults to an interactive 3D interior with selected components and colored functional curves; a 2D overview and searchable tables remain available. Curve endpoints derive from named CAD bounds and represent relationships, not physical harness routes or contact coordinates. Ground topology stays in the table because NT1 has no CAD solid. Technical viewers load near the viewport and pause while hidden; the dormant homepage canvas is retained.

## Which connections are confirmed

Latest builder update: camera operation and facial tracking are confirmed on the robot, alongside display/audio. Their component states are Implemented. The hardware README records an assembled THT order with JLCPCB: 37 components soldered by the supplier; F1/F2 holders and fuses, plus the JP1 shunt, are fitted by hand. The page links the order's BOM, placement file and instructions, and separately labels the PCBWay PCBA package as an alternative. Receipt, integration and electrical checks are not presented as validated. Visual gaze tracking is separate from future servo-driven head tracking.

`src/data/operationalWiring.ts` and `public/engineering/hardware-connections.md` record the builder's supplied table. Display and ReSpeaker operation together is confirmed. Display DC is BCM24 / physical18; RESET is BCM25 / physical22; touch IRQ is BCM17 / physical11. The latest explicit ReSpeaker table uses 5 V physical4, 3.3 V physical1, GND physical6, I2C physical3/5, MCLK physical7 / BCM4, I2S physical12/35/38/40 and AUD_RST physical37 / BCM26. These 11 rows supersede the earlier audio hookup list.

The builder confirmed Raspberry/Black Pill UART communication at 115200 8N1: Pi physical 8 / GPIO14 TX → STM32 PA3 RX and STM32 PA2 TX → Pi physical 10 / GPIO15 RX, with common GND. Servo channels were physically moved on the carrier: HEAD_PAN PB6/J7, LEFT_ARM PB7/J8 and RIGHT_ARM PB8/J9. J10/J11 remain reserved. This does not establish calibrated neutral, safe mechanical limits, or final firmware/profile correspondence. Backlight/overlay, exact buck current rating, protection/fuses/distribution, battery-to-Pi regulator and final PCB connectors remain pending. Preserve the working GPIO configuration.

`src/data/engineering.ts` and `carrier.generated.json` remain the separate native KiCad source. The operational wiring table now distinguishes the builder-confirmed UART and three active PWM channels from reserved connectors and still-pending power work. The 3D/source preview does not certify mechanical safety or measured servo position.

## Assets and performance

`public/models/cuty.glb` is rebuilt from the current November 6 CadQuery source. The web GLB is **1,093,424 bytes, 113 named meshes and 192,642 triangles**, with 0.25 mm CAD tessellation and gltfpack quantization/compression; no mesh simplification is requested. Measured web bounds are approximately 180.00 × 365.00 × 173.41 mm. The updated H3 visor depth is 10.72 mm and H4 display/camera bars span 87.05 mm. These are model dimensions, not manufacturing tolerances. Names and the integrated LCD mesh are retained. There are no authored animation clips or skin.

`public/models/carrier-assembly.glb` is the 45-mesh mechanical subset extracted from the current CAD assembly. The source-package GLB remains unchanged in `hardware/cad/`; the website model is generated separately from the current source code and its `parts.json` reference data. Recovered face PNGs/poster remain in `public/assembly/` as references; runtime face animation continues using the original four WebP atlases under `public/face/`.

The existing Three/Drei meshopt decoder is bundled locally; no CDN decoder, remote font, HDR or AI service is required. DPR is capped, technical canvases are lazy, hidden views pause, static homepage geometry is batched, and no postprocessing is added. There are no FPS/Lighthouse claims. Vite retains a large shared 3D-chunk advisory.

## Regenerate assets

No new runtime dependency was installed. CadQuery/trimesh and gltfpack are build-only tools cached within `web/node_modules/.cache`.

From repository root, using a Python environment with `cadquery` and `trimesh` installed:

```powershell
py -3 -m venv web/node_modules/.cache/cadquery-builder/venv
web/node_modules/.cache/cadquery-builder/venv/Scripts/python.exe -m pip install cadquery trimesh
web/node_modules/.cache/cadquery-builder/venv/Scripts/python.exe web/scripts/build-current-nido-model.py
cd web
npm.cmd exec --yes --cache ./node_modules/.cache/npm-tools --package=gltfpack@1.3.0 -- gltfpack -i node_modules/.cache/cadquery-builder/out/cuty_v17_web.glb -o node_modules/.cache/cadquery-builder/cuty-v17-web-optimized.glb -kn -km -vp 16 -vn 12 -cc
node scripts/export-current-nido-model.mjs
```

The build helper works on a temporary copy under `node_modules/.cache`, adds the checked-in `scripts/data/cadquery/parts.json` input, and forces a fresh CAD rebuild. Windows uses Arial for engraved lettering when the source's Linux Inter fonts are unavailable; this does not change mechanical dimensions. The model exporter validates H3, H4 and LCD mesh presence before replacing the public GLBs and metadata.

`import-nido.py --prepare` only extracts the source-package GLB and historical reference assets; it cannot replace the current website GLB. Do not use the legacy `export-nido.mjs` for current assets. Rebuild the site model only with the current CadQuery build and validated exporter above. The source CAD generation/check scripts are not automatically executed.

Build guide export: from `web/`, `node scripts/export-build-guide.mjs`. It reads the steps from `docs/guides/armado-cuty-fijo/index.html`, merges the English text and real-build notes in `scripts/data/build-guide/`, checks that both languages have the same lines, writes `src/data/buildGuide.generated.json` and copies the interactive guide to `public/guides/armado/`.

Native KiCad export: from repository root, `raspberry/.venv/Scripts/python.exe web/scripts/export-engineering.py`. This compares native pad nets to `scripts/netlist.py` before generating source downloads and includes the current JLCPCB order files and PCBWay alternative; it does not define the confirmed operational wiring. Current printable Nido export: `raspberry/.venv/Scripts/python.exe web/scripts/export-current-nido.py`. Original face export: `raspberry/.venv/Scripts/python.exe web/scripts/export-face.py`.

## Main files and future integration

- `App.tsx`, `cinematic.css`, `nido.css`: bilingual narrative and responsive presentation.
- `components/IntroSequence.tsx`, `Choreography.tsx`, `AssemblyStory.tsx`: opening, measured story and supplied assembly images.
- `viewer/Scene.tsx`, `RobotViewer.tsx`, `robot.ts`, `assembly.ts`: original face integration, named geometry, exclusive exploration and visual demos.
- `components/PcbDesign.tsx`, `WiringConnections.tsx`, `EngineeringViewport.tsx`, `viewer/EngineeringScene.tsx`: native layout and spatial inspection.
- `data/operationalWiring.ts`, `engineering.ts`, `nido.generated.json`: confirmed hookup table, separate native electrical design and measured geometry.
- `scripts/import-nido.py`, `build-current-nido-model.py`, `export-current-nido-model.mjs`, `export-current-nido.py`: archive references, current CadQuery build, validated GLB export and print-package export.
- `communication/robot.ts`: optional read-only HTTP polling for the robot status panel. `faceFrames.ts` and `state/FaceFrames.tsx` remain decoded-frame boundaries, independent of database state.

Live is offline by default. To show Raspberry telemetry, build with `VITE_ROBOT_STATUS_URL=http://127.0.0.1:8765/api/robot/status` and enable the Pi endpoint using `CUTY_TELEMETRY_ENABLE=1`. The endpoint must remain bound to loopback; set the exact frontend origin in `CUTY_TELEMETRY_ORIGIN` when cross-origin access is needed. From a development PC, forward that loopback port over SSH (`ssh -L 8765:127.0.0.1:8765 <user>@<raspberry-ip>`). The endpoint only serves GET status and cannot move the robot. Values are commanded references, not measured positions; firmware/profile match and physical output stay marked unverified. No remote motion API, authentication service or database is provided.

## Static deployment

Vercel: Root Directory `web`, Vite preset, build `npm run build`, output `dist`. Netlify: base `web`, build `npm run build`, publish `dist`. GitHub Pages: publish complete `web/dist`; relative base supports subdirectories, or set `BASE_PATH=/C.U.T.Y/`. No domain/deployment configuration changed and no production deployment was performed.

Research/file map: [EXPERIENCE_PLAN.md](docs/EXPERIENCE_PLAN.md), [REDESIGN.md](docs/REDESIGN.md), [NIDO_INTEGRATION.md](docs/NIDO_INTEGRATION.md). Validation: [VERIFICATION.md](docs/VERIFICATION.md).
