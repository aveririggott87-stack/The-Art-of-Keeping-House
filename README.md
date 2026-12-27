# The Art of Keeping House — V11.4

A woodland-themed cleaning companion with a persistent village, seasonal collections and practical focus sessions.

## Install this release

1. On the existing website, open Settings > Export my data to make a backup.
2. Finish or cancel any active cleaning session before upgrading.
3. Extract this ZIP into a folder on your computer.
4. Upload the extracted website files to the **root of your existing GitHub Pages repository**, replacing the matching files. Upload the files themselves, not the ZIP. Preserve the `supabase/functions/narrate/` path if you also upload the optional narrator source. GitHub Pages stays on the existing branch and root folder.
5. Commit the changes and wait for GitHub Pages to deploy. Reload the website (Ctrl+F5 on Windows). Sign in with your usual account.

The GitHub Pages address does not change. The original Supabase project, publishable key, table schema, local storage keys, tasks, task history, settings and XP are preserved. There is **no new database migration**; do not rerun setup.sql on an existing installation. Old Christmas/Botanical assets may remain in the repository; this release no longer references them. A new service-worker cache replaces older website caches.

## Enable Annabel (ElevenLabs narration)

The included site does not store the ElevenLabs API key. The website can use its existing browser narrator until the optional private endpoint is deployed.

In your **existing Supabase project**:

1. Go to Edge Functions > Secrets. Keep the existing `ELEVENLABS_API_KEY` secret; add a second secret named `ELEVENLABS_ALLOWED_EMAIL`, with the email you use to sign in to The Art of Keeping House as its value. This restricts the voice to your verified account. Do not put either secret into GitHub files.
2. Deploy a new Edge Function named **narrate** using the code in `supabase/functions/narrate/index.ts`. The function independently validates each Supabase access token and the allowed email, and only accepts your GitHub Pages origin. It uses Supabase's built-in URL and anon key environment variables. If your project uses newer signing keys and the gateway rejects a valid user token, the gateway verification option may need to be adjusted; the function itself still validates the token with Supabase Auth before calling ElevenLabs.
3. Sign in to the site. Open **Settings > Audio**, choose **Annabel (ElevenLabs)**, enable **Spoken task instructions**, preview the voice, and save settings.

The voice ID is `tiLGT9eftokjCKvXtgmt`. Requests send only the spoken text to ElevenLabs, and require an authenticated online connection. Playback may consume your ElevenLabs plan credits. The website caches up to 180 generated phrases per browser (cache clearing or changing browsers may cause regeneration). Browser voice remains available if the function has not been deployed, the provider refuses a request, your quota runs out, or you are offline. A provider fallback is reported when previewing. Audio previews and music/ambience are initiated by user interaction; mobile browser playback policies may differ.

## V11.4 refinement
- Removed the separate Home sound panel entirely. Four global circular icon controls (Ambience, Music, Voice, Chimes) now sit at the right end of the navigation bar, with brass-filled enabled states and muted, slashed disabled states.
- At narrower widths, a circular Sound button opens the same four controls in a compact toolbar menu. The menu supports keyboard navigation, Escape and outside-click dismissal.
- Audio switches work everywhere without rerendering or clearing the active cleaning plan. Settings checkboxes reflect changes to narration and chimes from the toolbar; volume and ambience source remain in Settings. Tavern remains the default. Browser playback still requires an interaction after reloading.
- No changes to art, village progress, tokens, session rules, stored data or the database. Updated service-worker cache and module references.

## V11.3 refinement
- All eight year-round village discoveries and all 48 seasonal collectibles now use the approved miniature-vignette art direction: elevated map perspective, painterly woodland textures, tiny ground/surface patches, a warm parchment backdrop and season-appropriate details.
- Each festival has a separate six-cell sprite sheet. The collection journal shows muted previews of known locked pieces, full-color art for earned pieces, and keeps the rare mystery item concealed until earned. Earned seasonal collection thumbnails display their own artwork on the Wheel of the Year. At desktop widths, the six seasonal treasures fit in a single row and the permanent cards place illustration and details side by side, reducing scroll and unused space.
- Existing item IDs/order, unlock thresholds, collected items, token balance, history, settings, audio and map controls are unchanged. This release updates art and its display only. No database changes or Supabase function redeployment required.
- Other seasonal village maps remain on the year-round master map; this update adds their collectible artwork, not new full-village backgrounds. The PWA cache and module references are updated.

## V11.2 refinement
- Four independent Home sound switches: ambience, background music, narration and chimes. Switches report actual on/off status and do not reload or clear session planning inputs. Narration and chime settings persist with the account. Ambience and music playback continue across tabs within the current page session; browsers require a click after fresh page loads, so playback starts off. Settings retain audio volume/source controls.
- Tavern is the default ambient selection and uses the supplied medieval tavern audio. Earlier None/Woodland village selections resolve to Tavern; explicitly chosen Winter wind or Fireplace are retained. Selection is separate from playback.
- The supplied Wheel of the Year image is unchanged. Invisible equal click sectors remain, but the wedge fills are removed. A small brass ring identifies the viewed festival on its actual spoke endpoint; a dark diamond identifies the current festival while previewing another. Keyboard selection retains focus.
- All eight permanent discovery illustrations now show natural still-life scenes within the actual woodland village, with timeworn objects, window light, moss, wood and stone. Collected progress and achievement thresholds are unchanged. Yule seasonal artwork is unchanged in this release; subsequent seasonal collectibles should follow the new art direction.
- No database or Edge Function changes. The service worker cache and module references have been bumped.

## V11.1 refinement
- Your supplied transparent Wheel of the Year artwork replaces the old pie-and-button interface. Eight exactly spaced interactive targets follow the artwork's spokes, with accessible names, selected/current festival states, and a compact collection shortcut. The source artwork uses the name Lammas for Lughnasadh; both names refer to the same event in this site.
- Cleaning history sits immediately below Your progress. The Village discoveries preview moves beneath the planner to balance the desktop dashboard.
- Eight illustrated, permanent year-round treasures now use the same discovered/locked card treatment as the festival collection. This combines the old landmark goal list and separate discovery list into one useful collection. Existing landmark categories, thresholds and earned counts are unchanged; no reset is necessary.
- Token earning rules are displayed on Home, the collection and Quests. The reward formula is unchanged: 2 for a resolved session with at least one newly credited task, plus 1 per 5 newly credited tasks. The six-token seasonal redemption is unchanged.
- Updated service-worker cache and asset references. No changes to the narration endpoint or Supabase database.

## V11.0 foundation

- Renamed to The Art of Keeping House, with the approved permanent colors #293834, #4f5e59, #787c7b, #b39b72 and #ddd7ca; self-hosted Metamorphous and Inter.
- Redesigned Home with no redundant introductory hero, collapsed Choose your approach below Quick launch and collapsed Cleaning history directly below Your progress, smooth disclosure transitions, aligned discoveries, compact active-session view, and an always-available active-session button.
- A single woodland village with permanent progression, a seasonal map, interactive landmarks, responsive compact/expanded map, snow, light, smoke and particle overlays.
- Wheel of the Year: Yule, Imbolc, Ostara, Beltane, Litha, Lughnasadh, Mabon and Samhain. The calendar uses fixed representative local dates, not exact astronomical instants. You may explore the collections outside their active season; progress remains and can resume when the festival returns.
- Six collectibles per festival: four visible milestones, one rare discovery (random chance, guaranteed by the fifth credited session) and one token redemption. Complete a collection to unlock permanent village lights. Tokens and discoveries are awarded only on resolved sessions containing newly credited tasks. Tokens are shared across festivals; earned treasure and village progress never expire. Existing XP and village achievements are migrated into permanent progress, but new festival tokens and treasures are not retroactive.
- Yule has a bespoke village illustration and six original keepsake illustrations. The other festivals use the master village map, and V11.3 supplies their illustrated collectibles. The supplied winter background video is used for Yule/Imbolc; other festivals use the master village backdrop.
- Independent completion chimes, spoken narration, woodland ambience and Snow Day Lofi controls. Supplied audio files are included. Volume and playback are independent.
- Existing daily, weekly, monthly and seasonal quests, real-life rewards, library priorities, all 61 cleaning tasks, timers and laundry controls, backups, reset board option and focus flow retained. Do Later moves a task to the end; Skip removes it from this session without earning credit. Cancelling or closing/reloading an unfinished session discards its pending progress; completed-session history remains.

## Verification and release boundaries

Run `npm test` with Node.js 22.18+ (or Node 24). Tests cover the cleaning engine, migration, planning order, priorities, complete apartment resets, skip and cancellation, recurring credit, board reset, festival calendar, collections, random-reward guarantee, shop and mocked protected narration endpoint. Local Chromium browser checks use a demo account and test Home, both disclosures, focus launch/minimize/reopen, skipping and completing tasks, all eight radial festival targets, all nine illustration sheets loading correctly, keyboard selection, legacy milestone preservation, illustrated discovery dialog, actual independent audio playback, Settings synchronization, active-session access, and adaptive audio toolbar/menu at 320, 390, 768, 1120, 1279, 1280, 1440, 1920 and 3200 px viewport widths. No live Supabase account data, real ElevenLabs calls or GitHub deployments were exercised. The endpoint and media playback on the deployed site should be verified after installation.

The app's public config contains only the existing publishable Supabase key. Never commit an ElevenLabs secret, Supabase service-role key or database password. User-supplied stock assets are provided for use in this project; ensure the licenses cover your intended public website use. Metamorphous and Inter licenses are included.
