# Changelog

## 1.1.0 — Interactive enhancement pass
- Added an isolated, live 3D apartment interior camera.
- Added an Explore 3D Interior / Return to Floor View control.
- Added open-front floor cutaway presentation with white section edges.
- Added more layered procedural furniture, plants and floor-lamp details.
- Added promenade benches and low planting.
- Added dusk moon and star accents.
- Added SUV-like variation to the procedural traffic fleet.
- Added a simulated cursor overlay to the P-key walkthrough.
- Updated project specification and run instructions.

The walkthrough remains a live camera sequence; MP4 frame capture/export is not included in this version.

## 1.2.0 — Architecture and navigation pass
- Grouped each floor's front facade so the selected floor can open as a cutaway.
- Added white architectural section returns.
- Added balcony planter troughs, bronze facade fins and soffit detail.
- Added an illustrative apartment spatial-layout graphic.
- Added bounded WASD / arrow-key movement inside an isolated residence.
- Improved interior orbit and zoom behavior.
- Fixed HTML line breaks and interior movement vector handling.

## 1.3.0 — Environment and navigation controls
- Added day/night lighting presets, sun/moon discs and adaptive practical lighting.
- Added Clear, Cloudy, Rain and Fog scene weather presets.
- Added animated rain particles, drifting clouds and wet-road sheen.
- Added adjustable mouse-look sensitivity and walking speed.
- Added Shift sprint and improved movement keyboard handling.
- Added responsive environment toolbar and movement settings panel.

## 1.4.0 — Living neighbourhood and exploration pass
- Added a time-of-day slider with continuously changing sun, dusk, night and practical lighting.
- Added a neighbourhood aerial / masterplan camera view.
- Added illustrative mall, school and airport landmarks plus mixed-use city blocks and road connections.
- Added a moving passenger aircraft across the skyline.
- Added animated low-poly pedestrians, cats and dogs around the garden promenade.
- Added first-person neighbourhood Walk Mode with WASD / arrow movement, mouse-look and sprint.
- Expanded human-scale garden and amenity lighting for nighttime scenes.

## v1.5.0 — Destination Explorer & Room Teleport
- Added a compact neighbourhood explorer with a schematic clickable map, amenity directory, destination search and browser speech-recognition navigation (Chrome/Edge support required).
- Added projected, clickable world labels for the mall, school, airport, garden, riverfront, residences and main entrance; 3D amenity building meshes are clickable too.
- Added room teleport controls for living room, kitchen, bedroom, bathroom and balcony, with distinct camera targets and dedicated bathroom/kitchen fixtures.
- Adjusted the two apartment rows to maintain a consistent gap and alignment across all eight floors.
- Added layered procedural cloud-volume shading and extended optional Poly Haven texture downloads with a wood-floor material.


## v1.5.1 — Interior access fix
- Added a persistent floating Apartment Tour bar that appears immediately when entering a selected residence.
- Room buttons for Living, Kitchen, Bedroom, Bathroom and Balcony are now visible without scrolling the residence details panel.
- Entering a 3D interior now starts in the living room; selecting a room animates the camera to a dedicated view and highlights the active room.
- Increased the interior camera field of view for a more usable room-scale perspective and widened the bounded movement area.
- Added extra bathroom shower/mirror details and kitchen refrigerator, backsplash and sink/tap details.

## 1.5.2 — Floor selection fix
- Added a persistent FLOORS control to the bottom navigation.
- Made the RIVERSIDE RESIDENCES world label open the building directory.
- Added clickable projected level markers directly on the building facade.
- Added a single floor-directory action shared by the hero and navigation controls.


## v1.5.3 — Interaction reliability and layout pass
- Added a persistent quick floor selector with direct Level 01–08 actions.
- Added a floor-specific apartment list so all four residences can be opened without relying on 3D marker hit-testing.
- Kept the floor directory open after selecting a level and made the selected level state explicit.
- Improved navigation, destination dock, scene label and side-panel stacking/alignment across desktop and mobile breakpoints.
- Reset stale floor/apartment selection UI when returning to the full building view.
- Fixed the close-residence return path when no floor was previously selected.


## 1.7.0 — Client quality pass and multilingual control
- Refined water, shoreline, and animation; added a true TQS Garden environment.
- Corrected amenity camera destinations and preserved current location when entering walk mode.
- Added English/Hindi/Marathi voice intent handling with contextual open/close/show commands and out-of-context protection.
- Replaced P-key walkthrough with a guided 360° tour and added Top View.
- Added cinematic TQS loader, brighter night occupancy lighting, improved glass, richer image tuning and cancellable eased camera transitions.


## 1.8.0 — Visual QA and navigation correction
- Closed the facade floor-to-glazing seam; brightened landscape greens and night lighting; added a luminous moon.
- Fixed amenity-specific walk mode and prevented pointer/wheel interaction from snapping back to residences.
- Reframed the airport from its front entrance, staggered traffic and curated the 360° tour around relevant views.
- Simplified voice mode to English-only TQS destination navigation and added full-screen presentation mode with Escape exit.


## 1.8.0 QA details
- Walk-mode pointer picking and wheel zoom no longer route to the main apartment.
- Airport is approached from the terminal frontage; the tour uses seven curated destination shots.
- Fullscreen mode hides the project interface and uses Escape to exit.


## 1.9.0 — Free roam and top-view camera lock
- Replaced amenity walk boxes with full-site free roam and a river-only invisible collision boundary.
- Fixed destination-anchored orbit/zoom, restored muted dark greens, locked top-down camera rotation, added same-lane vehicle spacing, made floor-directory close return to the main page, and extended loading to 8 seconds.


## 1.10.0 — TQS Airport district and walk collisions
- Replaced intersecting far-bank blocks with a spaced airport-side city grid and dedicated access boulevard.
- Built a recognizable TQS Airport terminal/control tower/apron/runway environment, added a bridge to the airport, and allowed river crossing only on the bridge.
- Added solid building collision to walk mode and mouse-wheel movement while preserving WASD/arrow navigation.


## 1.11.0 — Free-roam controls and amenity polish
- Removed the centre entrance post from the airport glazed frontage.
- Added automatic first-person free-roam on WASD, mouse-look, sprint, and persistent fullscreen controls.
- Added airport car parking, static parked cars, airport security guard and residential ATM kiosk.
- Added voice concierge aliases and destination cards for parking, security, ATM and bridge.


## 1.12.0 — Air navigation and revised site layout
- WASD now flies the exterior camera through the scene without entering Walk Mode; Q/E provide vertical movement, Shift accelerates, and mouse orbit remains available.
- Relocated parking to the marked area behind/left of TQS School and removed the airport parking area.
- Removed airport security and its amenity/voice destination; removed bridge from amenities while retaining the physical bridge.
- Replaced the ATM with TQS Bank and cleared obstructing entrance trees.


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
