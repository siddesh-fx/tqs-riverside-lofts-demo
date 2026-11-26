# Riverside Lofts — Interactive Three.js Specification

## Product intent
A premium, dusk-lit interactive real-estate experience for THAT QUIET STUDIO. The primary experience is a live Three.js scene; the guided 360° tour is supplementary and never replaces interaction.

## Scene dimensions and assumptions
- Building: 8 levels above a 1-level podium, 4 homes per level (32 homes total).
- Floor-to-floor height: 3.35 m.
- Main residential mass: approximately 18 m wide × 12 m deep.
- Site: landscaped arrival court, two sidewalks, two-way road, promenade and river edge.
- Camera: perspective 36° FOV, orbit / pan-style drag rotation and wheel zoom; exterior, river and street presets.
- Lighting: dusk environment with warm directional key, cool river fill, warm interior practicals, street bollards and soft fog.

## Architecture
- Procedural slabs, columns, grouped glass facade, bronze mullions, balconies with planter troughs, white section returns, rooftop parapet/pergola, podium and entrance canopy.
- Four distinct unit types per floor, with indicative living furniture and partitions.
- Floors are independent scene groups so floor selection can isolate one level.
- White structural side walls and floor plates provide the architectural-model / cutaway reading.

## Homes and data
- IDs: L01-01 through L08-04.
- 4 homes per floor, 32 total.
- Unit types: River Suite, Corner Loft, Garden Residence, Skyline Home.
- Indicative area: 1,040–1,325 sq.ft. plus a small floor-based variation.
- Indicative 2–3 bedroom layouts and 1–2 bathrooms.
- Three free editorial interior reference photos per unit type are used as illustrative listing photography; they are not claimed to be exact photographs of the generated 3D unit.

## Street and river
- Road with dashed center markings and animated procedural vehicles.
- Four distinct procedural vehicle silhouettes / paint finishes (including SUV-like variants), animated along two lanes.
- Promenade, river plane, ripples, planter trees, bollard lights and distant contextual blocks.

## Interactions
1. Explore Residences opens the floor directory.
2. Selecting a floor hides the other levels, flies the camera to the selected floor and exposes four apartment pins.
3. The selected floor's front facade group is hidden to reveal the interior and white section returns.
4. Hovering a pin opens a preview card.
5. Clicking a pin or apartment mesh opens a detail panel with three image views, bed/bath/area data.
6. The detail panel's **Explore 3D Interior** action isolates the selected apartment and opens a live interior camera; drag to look around, use WASD / arrow keys to move within the apartment footprint, and use the button again to return to the floor view.
7. A schematic spatial-layout graphic is displayed in the residence panel.
8. View All Floors restores the complete building.
9. Exterior / River View / Street Level buttons switch camera presets.
10. Drag rotates the camera; wheel zooms. In an isolated apartment, drag looks around and WASD / arrow keys move within bounded room dimensions.
11. P toggles a 12-second cinematic camera path with a simulated cursor overlay. It is not a video export and does not disable the rest of the application outside playback.
12. Escape backs out of the current selection.

## Asset policy
- No paid APIs, paid models or generated AI assets are required for this prototype.
- Building, interiors, landscaping and vehicles are procedural Three.js geometry. Furnishings use layered procedural pieces; the selected residence can be isolated for a live interior camera view.
- Listing photo cards use remotely hosted Unsplash images as free illustrative references; replace with project-specific licensed images for a commercial deployment.
- Procedural material palette is the fallback. Run `npm run assets:download` to fetch two Poly Haven CC0 1K PBR sets (Concrete Wall 009 and Asphalt 02), which the scene loads automatically when present.

## Production follow-ups
- Replace illustrative unit geometry with architect-approved plans / dimensions.
- Add actual Poly Haven PBR maps and an HDRI after choosing specific assets and downloading their licensed files.
- Replace illustrative Unsplash cards with approved project photography or generated images.
- Add mobile touch gestures, keyboard focus management, reduced-motion mode and accessibility labels for production.
- Implement high-resolution frame capture / MP4 encoding as a separate export utility after performance profiling.

## Environment controls (v1.3)
- Day / Night button switches sky, sun/moon balance, ambient fill, apartment practicals, streetlights and atmospheric fog.
- Weather selector offers Clear, Cloudy, Rain and Fog. Rain uses animated falling line particles, a wet road overlay and a more reflective road material; cloudy/rain/fog states alter sky haze and direct-light intensity.
- Clouds drift slowly across the distant sky. These are local visual presets, not a live meteorological feed.

## Movement controls (v1.3)
- Interior movement uses WASD or arrow keys; hold Shift to sprint.
- Movement speed is adjustable from 0.8 to 5.0 scene units per second.
- Mouse-look/orbit sensitivity is adjustable from 0.001 to 0.012 radians per pixel.
- Apartment movement remains bounded to the approximate room footprint.


## v1.4 neighbourhood and environment
- Time-of-day slider (00:00–24:00) blends ambient, directional, moon/sun and practical lighting.
- Aerial overview frames the full residential site and illustrative surrounding city.
- Amenity massing: retail mall, community school and airport terminal, plus mixed-use urban blocks and roads.
- Animated aircraft, low-poly pedestrians and companion animals populate the skyline and garden promenade.
- First-person neighbourhood Walk Mode supports keyboard movement, mouse-look and sprint.
- Amenity locations and labels are conceptual scene composition, not geospatially accurate real-world facilities.

## v1.5 Destination and room navigation
- Right-side destination dock: schematic site map, amenity shortcuts, text search and optional speech-recognition input.
- World-space HTML labels are projected from amenity/landscape anchors and can be clicked to teleport. Amenity meshes also support raycast selection.
- Room navigation teleports the camera to named interior viewpoints: living, kitchen, bedroom, bathroom and balcony.
- Apartment row offsets are regularized to preserve a small gap between the two rows on every floor.
- Procedural cloud-volume shader layers are used as a lightweight volumetric-cloud impression; they are not a physically based atmospheric ray marcher.
- Optional wood-floor PBR maps are included in the Poly Haven downloader; procedural materials remain available as fallbacks.


## v1.6 interaction and layout rules
- The floor directory is opened contextually from the TQS Residences label or FLOORS navigation; do not show persistent floor-number overlays in the default exterior view.
- Keep the building parcel clear of through-roads. Vehicle paths belong on designated carriageways; pedestrians and pets stay on the promenade/garden route outside the building footprint.
- TQS naming is used for the residence collection and amenity landmarks.
- Voice concierge begins after explicit microphone activation, remains active continuously, and stops only on explicit user request or permission/error state. Voice commands control destinations, floors, residences, rooms, camera presets, time, weather and interface panels.
- Keep the UI font Manrope and preserve Playfair Display for the hero headline.


## v1.7 client-presentation requirements
- Render the river as an opaque, deep-water surface over a lower riverbed with visible banks and subtle surface movement; it must not resemble a road.
- Include a distinct, explorable TQS Garden with paths, planted areas, seating and lighting.
- Amenity destination commands must fly to the selected amenity and preserve that location as the starting point for walk mode.
- Provide English (en-IN), Hindi (hi-IN) and Marathi (mr-IN) voice recognition selection. Natural project-specific intents may open, close, show, hide, navigate, select and adjust the entire project. Unrelated speech must not trigger navigation.
- Provide contextual close behaviour, a close-everything reset to the main TQS view, and show-everything reset to the full project view.
- Use a 360-degree guided project tour, not a keyboard-only shortcut. Remove the old P-key instruction.
- Opening sequence is a cinematic branded TQS loading screen. Top View is a true overhead camera preset.
- Preserve the Manrope UI and Playfair Display hero headline. Improve material response, lighting, shadows and eased camera transitions without compromising interaction smoothness.


## v1.8 visual and navigation QA
- Close the dark horizontal seam between floor glazing and slab using a continuous facade sill/spandrel detail.
- Foliage should read as natural, clear green, not near-black green.
- Night mode must show a visible luminous moon, a soft halo, readable building silhouettes and practical lighting.
- Amenity camera views must approach the front of each building. The airport view must frame the terminal's front entrance.
- In walk mode, mouse clicks and scroll zoom must never reset the camera to the residence. Each destination has its own movement bounds and walk start point.
- Cars must be staggered in separate lanes and not share initial positions.
- 360 tour should only show meaningful destination views with deliberate framing; no top-down or irrelevant fly-through segments.
- Voice mode is English-only and scoped to TQS destination navigation. Hindi and Marathi options are removed.
- Full-screen presentation mode hides all controls and overlays; Escape exits.


## v1.9 navigation and collision requirements
- Walk mode is free-roam across the modeled site from any amenity; do not confine users to an amenity-specific box.
- The river water channel is the sole world collision boundary; promenades and both banks remain walkable.
- Mouse orbit and wheel zoom in an amenity view must remain centered on the selected amenity, never jump to the residences.
- Top view is always a vertical orthographic-like overhead perspective: no pitch/tilt. Drag only rotates the plan, wheel changes altitude, and keyboard pan stays overhead.
- Same-lane vehicles must maintain minimum separation and never overlap/pass through each other.
- Closing the floor directory fully exits the floor-selection state and returns to the main exterior/hero view.
- Initial loader duration must be at least 8 seconds.


## v1.10 airport and collision requirements
- TQS Airport must be a dedicated airport precinct, not a cluster of generic buildings. Include a terminal frontage, gate/jetway elements, control tower, apron, runway, runway lighting and aircraft presence.
- Keep airport-side city blocks separated by a clear boulevard; no generic blocks may intersect the airport terminal or runway.
- Provide a continuous bridge from the residential-side promenade across the river to the airport access road. Include deck, rails, markings and lighting.
- The river is impassable except on the bridge deck corridor.
- Walk mode uses WASD/arrow keys and collides with residential, amenity and city buildings. Collision should slide along walls and apply to mouse-wheel first-person movement too.


## v1.11 free-roam and amenity requirements
- The airport terminal's central entrance must remain clear of a central vertical mullion/post.
- WASD/arrow movement from an exterior view should automatically enter first-person free exploration; mouse drag controls look direction and Shift sprints.
- Fullscreen must preserve all normal controls and destination navigation.
- Add short-stay airport parking with visible parked cars, a uniformed airport security officer, and a visible ATM on the residence's left approach.
- Airport parking, security, ATM and bridge must be discoverable through both the destination explorer and voice concierge.


## v1.12 navigation and site-layout requirements
- Exterior WASD/arrow input must move the current camera through the air without switching into Walk Mode; mouse orbit/look remains active. Q/E provide vertical movement and Shift accelerates.
- Relocate parking behind/left of TQS School; do not place a car park at the airport.
- Remove airport security as a scene amenity and remove airport security/bridge from the destination/voice amenities; retain the physical bridge crossing.
- Replace the ATM with TQS Bank at the same left-side residential location.
- Remove trees obstructing the bank, main residence entrance, mall entrance and school entrance.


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
