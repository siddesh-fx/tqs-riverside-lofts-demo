# Riverside Lofts — TQS Interactive Real Estate Prototype

A live, interactive Three.js scene with a guided 360° project tour and project-wide voice control; the site remains real-time and user-controlled.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Open a terminal in this folder.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

For a production build:

```bash
npm run build
npm run preview
```

## Controls
- **Explore Residences**: open floor directory.
- **Floor selector**: use the persistent Level 01–08 quick selector or FLOORS directory to isolate a floor; the directory lists all four apartments on the selected level.
- **Apartment card or home pin**: open the residence detail panel. The floor directory provides a reliable alternative to clicking small 3D markers.
- **Explore 3D Interior**: isolate the selected home and enter a live interior camera; drag to look around and use **WASD / arrow keys** to move inside the home. Click again to return to the floor view.
- **Residence layout**: view an illustrative spatial plan in the details panel.
- **Drag**: rotate view.
- **Scroll**: zoom.
- **Exterior / River View / Street Level**: camera presets.
- **P**: play / exit the 12-second camera walkthrough with a simulated cursor.
- **Escape**: close current selection.

## Notes
- This is a complete first interactive prototype with procedural 3D architecture, procedural cars, landscaping, moving traffic, floor selection and home detail panels.
- Interior gallery images are free illustrative Unsplash references, not exact renders of the procedural unit interiors.
- No paid AI credits or paid asset libraries are used.
- See `SPEC.md` for the scene and interaction specification.

## Optional free Poly Haven textures

The scene works immediately with procedural fallback materials. To fetch the CC0 1K PBR maps locally, run:

```bash
npm run assets:download
```

This downloads Concrete Wall 009 and Asphalt 02 diffuse, roughness and OpenGL normal maps into `public/assets/polyhaven/`. The scene automatically uses them when present. Poly Haven API and asset files are free; see `https://polyhaven.com/license`.

## v1.5.3 usability notes
- A persistent floor quick selector is available at the left of the scene.
- Selecting a level opens a list of its four apartments in the Building Directory. Choose a residence from that list or use its 3D pin.
- The bottom navigation and destination dock have revised stacking and responsive spacing.

## Enhanced build notes

The current enhanced build adds an isolated 3D residence camera, procedural furniture detailing, open-front architectural floor cutaways with white section edges, promenade benches and planting, dusk moon/stars, and SUV-like vehicle variation. The guided 360° sequence is an in-browser cinematic; it does not export a rendered MP4.

## v1.2 enhancement notes

- Front facade, balcony rails, planter troughs and bronze fins are grouped per floor; selecting a level hides its front facade to expose the cutaway.
- Added white section returns, rooftop crown/pergola detailing, and a residence spatial-layout graphic.
- Interior navigation now supports bounded WASD / arrow-key movement in addition to mouse-look/orbit.

## Day / Night, weather and movement controls (v1.3)

- **Day / Night**: use the top-right mode button to switch daylight and nighttime lighting.
- **Weather**: choose Clear, Cloudy, Rain or Fog. Rain includes animated rainfall and a wet-road sheen; cloud cover and fog adjust the scene atmosphere.
- **Movement settings**: open the gear button to adjust mouse-look sensitivity and walking speed.
- **Interior navigation**: WASD / arrow keys to move, Shift to sprint, drag to look around. The settings sliders apply immediately.

Weather is a real-time visual scene preset, not a live forecast or simulation of local weather conditions.

## Living neighbourhood and exploration (v1.4)

- **Time of day**: drag the top-bar slider from 00:00 to 24:00 for a continuous dawn / day / dusk / night lighting change. The Day/Night button jumps to midday or night.
- **Weather**: choose Clear, Cloudy, Rain or Fog. These are local visual presets, not live weather.
- **Aerial View**: use the bottom navigation to see the full residence and surrounding neighbourhood from above.
- **Walk Mode**: enter a first-person neighbourhood walk. Use WASD / arrow keys to move, drag to look, Shift to sprint, and Escape to exit.
- **Neighbourhood context**: illustrative mall, community school and airport terminal landmarks, city blocks, road markings, a moving aircraft, animated pedestrians, cats and dogs. These are conceptual scene elements, not verified real-world amenities or distances.
- **Night scene**: street and garden lamps, amenity entrance lighting, illuminated residential interiors and city windows respond to the time slider.

### v1.5 navigation upgrades
The right-side Destination Explorer contains a schematic neighbourhood map, clickable amenity shortcuts, text search and a microphone control. Voice navigation uses the browser Speech Recognition API where available (Chrome/Edge; microphone permission required). Search or say destinations such as mall, school, airport, garden, river, residences or main entrance. Click a world label or amenity building to fly the camera to it.

When a residence is selected, choose **Explore 3D Interior** or use the **Jump to a Room** controls to teleport directly to the living room, kitchen, bedroom, bathroom or balcony. The room views are camera teleport destinations inside the procedural apartment model, not separate scanned rooms. Run `npm run assets:download` to fetch optional CC0 Poly Haven concrete, asphalt and wood textures; the scene keeps procedural fallbacks if downloads are unavailable.


### v1.5.1 apartment room tour
Select a floor, click an apartment, then choose **EXPLORE 3D INTERIOR**. A floating **APARTMENT TOUR** control stays visible at the bottom of the screen; use Living, Kitchen, Bedroom, Bathroom or Balcony to smoothly teleport between interior views. The interior camera uses a wider field of view and WASD / arrow movement remains available after each transition. Click the × on the room-tour bar to return to the residence overview.


## v1.6 interface notes
- Click the **TQS RESIDENCES** world label or **FLOORS** in the bottom navigation to open the Building Directory. Floor numbers are no longer permanently overlaid on the building.
- Select a level in the directory, then choose one of its four TQS residences.
- Click the microphone once to start continuous voice control. It stays active until you say **“stop listening”** or click the microphone again. Browser microphone permission is required; Chrome/Edge are recommended.
- Voice examples: “show floors”, “select level 5”, “open residence 2”, “level 5 residence 2”, “go to kitchen”, “take me to TQS Mall”, “set time to 7 PM”, “set weather to rain”, “aerial view”, “walk mode”, “open settings”, “zoom in”, “stop listening”.
- Vehicle lanes remain on the front road; pedestrians and pets use the promenade, clear of the building footprint.


## v1.6 — TQS Voice Concierge and site-layout correction
- Open the floor directory by clicking the **TQS RESIDENCES** world label or the **FLOORS** bottom-navigation control. The floating numbered floor tags and permanent left-side floor rail have been removed.
- Choose a floor from the directory, then choose one of the four TQS homes. Home names use the TQS brand.
- TQS amenities: TQS Mall, TQS School, TQS Airport, TQS Garden & Promenade and TQS Riverfront Walk.
- Vehicle traffic stays on the front carriageway. The cross-site road that passed through the residential plot was removed, perimeter city blocks were repositioned, and pedestrians/pets were moved onto the promenade route.
- Click the microphone once to start continuous voice control. It stays active until the user says **“stop listening”** or clicks the microphone again. Browser microphone permission is required; Chrome or Edge is recommended.
- Voice examples: “show floors”, “select level 5”, “open residence 2”, “level 5 residence 2”, “go to kitchen”, “take me to TQS Mall”, “set time to 7 PM”, “set weather to rain”, “aerial view”, “walk mode”, “open settings”, “zoom in”, “stop listening”.
- UI typography uses Manrope; the editorial hero headline remains Playfair Display.


## v1.7 — Client presentation and multilingual voice control
- Reworked the river with a deep basin, opaque saturated water, layered banks and animated low-amplitude surface waves to prevent the ground plane from reading like a road beneath the river.
- Added a dedicated landscaped TQS Garden with walking path, trees, planting beds, benches, pergola and warm garden lighting.
- Updated TQS Mall, TQS School and TQS Airport camera destinations to frame the actual amenity rather than flying back to the residence. Walk mode now starts at the current destination so users can explore that area.
- Added a project-scoped voice intent layer for English, Hindi and Marathi. Select the recognition language in the voice panel; browser speech recognition uses one locale at a time. Commands include destinations, floors, homes, rooms, time, weather, camera views, settings, map, walking and close/show actions.
- Added contextual “close it”, “close everything” and “show everything” behaviour. Unmatched/out-of-project speech does not change the scene.
- Replaced the P-key walkthrough with a 360° guided tour button. The tour visits the residence, interior, TQS Mall, TQS School, TQS Garden, riverfront, TQS Airport and top view.
- Added a cinematic TQS loading screen, Top View preset, improved glass response, richer exterior and amenity night lighting, higher contrast/saturation, and cancellable eased camera transitions.
- UI remains Manrope; the hero headline remains Playfair Display.
- JavaScript syntax and DOM selector checks pass. Full Vite build, browser rendering, microphone recognition and frame-rate QA still need to be run on the target Windows/Chrome setup.


## v1.8 — Visual QA and destination navigation correction
- Added a continuous bronze/concrete sill-spandrel band to close the visible dark seam between the floor glazing and balcony/floor slab junction.
- Replaced dark green foliage with brighter natural greens across balcony planters, foreground trees, garden planting and promenade shrubs.
- Strengthened neutral night fill, warm practicals and moonlight; added a visible moon disc, soft halo and local moon glow.
- Repositioned the airport destination camera to the terminal's front (+Z) approach.
- Fixed amenity walk mode: entering walk mode places the user in the selected amenity's front plaza; each amenity has its own bounded walking area. Clicking the scene while walking no longer ray-picks apartment meshes or teleports the user back to residences. Mouse-wheel zoom in walk mode now moves the first-person camera rather than invoking the exterior orbit camera.
- Staggered vehicles across two lanes and four distinct starting positions to prevent initial overlap.
- Rebuilt the 360° tour around seven relevant project views only: residences, facade, mall entrance, school front, garden, riverfront and airport terminal front. Each view uses a controlled short arrival and stable hero framing.
- Removed Hindi and Marathi voice selection and commands. Voice mode is English-only and limited to TQS amenity/destination navigation; unrelated speech is ignored.
- Added browser full-screen presentation mode. It hides interface chrome and Escape exits full screen.
- Validation: JavaScript syntax and DOM selector/ID checks pass. A real browser render, speech recognition and visual camera QA still require running on the target PC.


## Voice scope in v1.8
Voice concierge is English-only and handles TQS destination navigation: School, Mall, Airport, Garden, Riverfront and return to Residences. Hindi and Marathi recognition options are intentionally removed in this build.


## v1.9 — Free exploration, river boundary and locked top view
- Walk mode now allows free movement throughout the whole modeled site from any selected amenity. The only world boundary is the river channel: both promenades/banks remain accessible, while the water itself is blocked by an invisible collision strip.
- Amenity camera orbit/zoom is anchored to the selected destination. Scroll and drag no longer snap the view back to the apartment.
- Restored the darker muted green palette for balcony planters, trees and landscape planting.
- Top view is a locked vertical camera. Drag rotates the plan in compass orientation only; it cannot tilt. Scroll changes altitude and WASD pans while remaining directly overhead.
- Cars use lane-aware spacing so vehicles in the same lane do not overlap or pass through one another.
- Closing Explore by Floor now returns to the main exterior page and restores the main hero, building, and camera.
- Loading screen remains visible for at least 8 seconds; the progress animation now runs for most of that interval.
- Validation: JavaScript syntax, duplicate DOM IDs, missing direct selectors and ZIP integrity checked. Browser runtime QA remains to be completed on the target PC.


## v1.10 — Airport precinct, bridge and building collision
- Removed the generic far-bank building row that intersected and visually merged with the airport terminal.
- Replaced random city parcel placement near the airport with fixed, spaced parcels west of a dedicated north-south access boulevard.
- Rebuilt TQS Airport as a dedicated precinct: glazed departures terminal, entrance canopy, gate piers, separate control tower, apron, runway, runway edge lights and a parked passenger aircraft.
- Added a raised two-sided bridge with guardrails, roadway markings and lamps, connecting the residence-side river promenade to the airport access road.
- River collision now permits crossing only within the bridge deck corridor; elsewhere the water remains blocked.
- Added walk-mode AABB collision for the residence building, mall, school, airport terminal/control tower and all generated city blocks. Movement slides along building edges; mouse-wheel movement also respects the collision system.
- Kept WASD/arrow movement active in walk mode, with the full airport campus included in free-roam bounds.
- Static syntax and DOM checks pass. Full visual browser QA still requires the user's local Vite environment.


## v1.11 — Free-roam controls and completed amenity layer
- Removed the central mullion from the airport terminal's main glazed entrance so the doorway is not obstructed by a vertical post.
- Pressing WASD or arrow keys from an exterior camera now automatically enters first-person free exploration. Mouse drag rotates the view; Shift sprints. Movement remains available in fullscreen.
- Fullscreen now retains the top controls, environment controls, destination explorer, movement settings, and bottom navigation instead of hiding them.
- Added an airport short-stay car park with marked bays and static parked vehicles.
- Added a uniformed airport security guard at the terminal approach.
- Added a lit TQS ATM kiosk on the left-side residential approach.
- Added voice-searchable and clickable destinations for airport parking, airport security, the ATM, and the airport bridge.
- Updated the navigation hint to explain WASD, mouse-look, sprint and scroll movement.
- Static JavaScript syntax, DOM selector and archive checks pass; browser interaction QA remains to be performed in the local Vite session.


## v1.12 — Air navigation and revised site layout
- WASD/arrow keys now translate the existing exterior camera through the air; they no longer automatically enter Walk Mode. Q/E move vertically and Shift accelerates. Mouse drag continues to orbit/look around the scene.
- The car park has been relocated from the airport to the open area behind/left of TQS School, as marked in the reference screenshot.
- Removed the airport security guard and removed airport security/bridge from the amenity and voice destination list. The physical river bridge remains in the scene.
- Replaced the residential ATM kiosk with a TQS Bank branch.
- Cleared trees from the TQS Bank, main residence entrance, mall entrance and school entrance sightlines.


## v1.13 — Bank frontage, TQS Parking and navigation repair
- Expanded TQS Bank into a full-width neighbourhood branch with a long glazed frontage and clearer entrance composition.
- Moved the parking court into the open far-side plot marked in the latest reference and renamed it TQS Parking; corrected the parking pad so its asphalt is visible rather than covered by a bronze slab.
- Restored exterior WASD/QE free-flight by removing the early return that prevented the exterior movement branch from running. WASD translates the camera/target together and never switches to Walk Mode.
- Added an airport security officer as a scene-only character with no banner and no amenity entry.
- Raised and separated the garden grass, paths and stone pads to reduce coplanar z-fighting/flicker.


## v1.15 — v1.13 visual baseline and free exploration
- Restored the v1.13 scene, lighting, materials, typography and interface as the visual baseline; limited visual changes to requested site edits.
- Replaced the former bank frontage with a larger TQS Grocery footprint extended into the previous vendor frontage; retained a smaller separate fruit market. No produce vendors or temporary stalls remain.
- Replaced the former parking plot with spaced low-rise buildings and a compact communications mast, with collision footprints aligned to the new building locations.
- Rebuilt the airport bridge as a curved, fully opaque road deck with solid concrete structure, asphalt surface, solid parapets/rails and connected road junctions.
- Moved the camera orbit pivot to the live camera target. After teleporting to an amenity, mouse orbit and WASD free-flight now preserve the user's current position and look target instead of snapping back to the amenity's original target.
- Removed bank and parking entries from destination and voice navigation.


## v1.16 — bridge deck and retail separation
- Rebuilt the curved bridge with explicitly opaque, double-sided concrete and asphalt deck materials plus a solid segmented underside so the surface remains visible from either camera side.
- Moved the bridge's landward approach from the garden-side bank to the opposite bank and updated its road junction and river-crossing movement corridor.
- Relocated the grocery and fruit market to a separate retail frontage beyond the school forecourt and residence footprint, removing the visual overlap between shop and school masses.
- Replaced the black shop entrance leaf with a warm, lighter glazed/taupe door finish.


## v1.18 — minimal airport access update
- Removed the TQS Grocery and TQS Fruit Market buildings.
- Removed the curved airport bridge and its rails, deck, markings and bridge lighting.
- Added one simple curved ground-level access road from the mall's right side, routed around the east bank of the river to the airport entrance.
- Moved the airport security guard to the centre of the entrance gate.
- Added a small animated flock of birds.
- All other scene elements and interface behaviour are retained from the uploaded v1.16 project.


## v1.19 — visual QA polish
- Raised the river surface above the surrounding terrain and deepened the basin to prevent the ground plane showing through the animated water as irregular muddy patches.
- Tuned the river to a clearer blue-green with softer reflections and repositioned surface ripples.
- Removed the flattened grey sphere clouds that appeared as floating discs; retained the layered procedural cloud-volume effect with softer opacity.
- Tightened the airport access road into a narrower, more direct route along the east bank, with reduced shoulder width and more restrained lane markings.
- Added a subtle verge along the airport road to define the road edge against the terrain.


## v1.20 — airport road removal
- Removed the dedicated curved airport access road, including its lane markings, road shoulders, and verge.
- Kept the airport, surrounding site layout, river, birds, amenities, and all other existing scene elements unchanged.
