# Release verification

## 1.2.2 pre-release checks

These checks cover [943405e](https://github.com/agammann/vibe-beasts/commit/943405e176ae1ff5973cec1224c662ef02a4725b), the main build with first-partner guidance that still identified itself as 1.2.1. The 1.2.2 release commit updates version metadata, download links, the offline cache and documentation. The results below describe the earlier build.

- [Windows integration run](https://github.com/agammann/vibe-beasts/actions/runs/49446112143) checked the [packaged Windows build](https://github.com/agammann/vibe-beasts/actions/runs/49231244922) against its receipts on GitHub-hosted Windows Server 2025. Mesa 26.3.1 llvmpipe provided software OpenGL 4.6. The snapshot loaded all 151 sprites, rendered eight frames and saved. GLFW warned about the window icon pixel format.
- A separate native GUI run followed **Battle → Hatch your first partner**, hatched Charmander after 30 real awake seconds, checked manual pause and five seconds minimized, fed, cleaned, played and trained five times. A three-turn Clover Meadow win earned 20 XP. Exporting, training again, confirming a dropped backup and reopening restored the exported progress, including level 6 and five training points.
- In an independent Windows Chrome 155 check, the hatch took 30 awake seconds. The countdown held during a 3.880-second pause and 4.179 seconds away after navigating off the page. Care and training succeeded. A four-turn win earned 20 XP and level 6. After reload, import and re-export, all 1,040 save tokens matched except `lastTime`. This check covered navigation away, with no separate hidden-tab result.

## 1.2.0 release checks

The release workflow rebuilds the Windows edition and the actual WebAssembly core from one committed source tree. It checks C++ rules, evolution/save fixtures, Windows replacement-file failures, browser save recovery, and all 151 sprite hashes. The rebuilt browser core and cache must match the committed bundle before packaging.

The package consumer in `scripts/check-release.ps1` verifies the source, browser and Windows ZIP checksums, all source Git blobs, matching release identities, Windows files/version and browser files. It rebuilds the delivered source and runs the delivered actual WASM against newly generated native save fixtures. Its optional `-VerifyWindow` performs the real Windows render/save/snapshot check on an OpenGL 3.3 desktop.

The Windows desktop and Chromium browser playthrough are separate release gates: a real 30-awake-second hatch, care, ordinary battle, pause/focus behavior and portable save round trips. Controlled-time fixtures cover 36/72-hour evolution; they do not represent days of elapsed manual play. Current package receipts and the repository's Actions run identify the exact checked source and build. Earlier dated checks below describe their original builds.

The bounded platforms are Windows x64 and Chromium. Phone-sized layouts are browser viewport checks; physical phones, Safari installation and native macOS/Linux runtime are outside that scope. MIT applies to original code and documentation, with separate Pokémon artwork/trademark rights as described in CREDITS.md.

## Browser save recovery — 2026-10-02

- An unreadable stored save stayed intact after a failed import, navigation away and reload in the rendered browser app. Confirming a valid native save restored the active battle and resumed normal saving. The automated persistence regression uses the actual WebAssembly core with a small DOM/storage test host; it also checks explicit new-partner selection.
- A fresh browser session completed a real 30-second hatch, ten training actions, a complete battle and its 20 XP reward. Field-guide search, manual pause across reload, export download and offline cached reload passed. Screenshots at 1440, 390 and 320 pixels were inspected; no horizontal overflow, page exceptions or external asset requests were observed.
- Native C++ tests were compiled with LLVM MinGW 20260922 and passed 1,580 simulated battles and the evolution/save checks. The committed WebAssembly module passed interoperability checks against the freshly generated native save fixtures.
- The published Windows `v1.1.0` ZIP matched its release SHA-256. Its existing executable passed the built-in window/render/save smoke test with all 151 sprites, and the snapshot was inspected. The Windows renderer was not rebuilt or manually played through for this browser-only fix.

These checks used Windows 11 and desktop Edge, with phone-sized viewports rather than physical phones. The earlier release evidence below remains separately scoped.

## v1.1 evolution update

- All 70 evolving species passed tests immediately below and at their level and cumulative time requirements. All 79 families share one 72-hour full-chain timeline per partner, including hatching; three-form families have a 36-hour intermediate milestone. Late evolution and older saves preserve cumulative time and earned levels.
- Native C++ regression tests completed 1,580 simulated battles. A separate local progression check earned its XP through 1,467 completed battles (1,465 wins, 2 losses), reached all 151 forms and 72 evolution branches, and checked all four routes. Time was simulated for testing; no accelerated play mode is shipped.
- The actual WebAssembly build rejected below-level and below-time saves, evolved Charmander at level 16 / 36 total hours, preserved its level and clock, and accepted a converted Eevee branch at level 36 / 72 hours.
- Local browser UI at `localhost:4178`: imported a level-15 fixture and verified disabled evolution; imported level 16 / 36 hours, clicked Evolve, and verified Charmeleon with 36 / 72 hours and level 16 / 36 toward Charizard. Desktop and 390-pixel phone viewport screenshots inspected; no horizontal overflow or relevant console errors observed.
- Windows native rendering/resource/save smoke test passed with 151 sprites. Its new total-hours and evolution-level indicators were visually inspected. Sprite provenance and JavaScript syntax checks passed.

The progression check does not represent 72 real elapsed hours of manual play. Physical-phone installation remains untested. Earlier broader release checks are recorded below.

## Tested locally

- C++17 engine compiled and its regression suite passed: egg/clock gating; 30-second hatching; cumulative evolution boundaries; level gating; care-independent evolution; sleeping, paused and suspended timers; all three Eevee branches; invalid action rejection; deterministic battle rewards; malformed-save rejection; save round trips; **1,580 complete simulated battles** over all 79 partner families and four routes.
- Actual Emscripten WebAssembly build passed timer, hatch, sleep/pause, invalid-import and **native-to-WebAssembly save compatibility** checks.
- Windows x64 native app linked statically, created its OpenGL window, loaded all **151 sprites**, rendered and saved successfully. Native screenshot inspected, including Windows high-DPI rendering.
- Browser UI: chose a starter, set clock, hatched in real elapsed time, trained, completed a battle using type burst/guard/tackle, received XP, and imported a native save through the file picker. Used a prepared 72-hour test fixture to check Eevee choice and evolution reveal; this did not require waiting 72 real hours.
- Responsive interface visually inspected at desktop and 390-pixel phone width; 320-pixel layout checked for horizontal overflow.
- All 151 source sprite hashes, dimensions, filenames and allowed Yellow paths verified. All 151 species are reachable through playable families/evolution and were encountered in a deterministic League simulation.
- Early ten-family preview saves successfully import into the expanded Vibe Beasts format.
- Offline browser proof: stopped the local server, evolved Eevee into Vaporeon, then reloaded from the cache with saved progress intact.
- Windows installer tested in isolated local folders: Vibe Beasts shortcut, identical executable hash, 151 sprites, and the installed copy passed its native smoke test.

## Scope

The Windows renderer and browser UI are separate interfaces over the same C++ rules. The native smoke test validates rendering/resources and save startup; it is not a complete manual playthrough of every Windows button. Phone checks use browser viewport emulation, not a physical Android/iPhone. Safari installation and OS download/reputation prompts were not independently tested. macOS/Linux native runtime behavior is not claimed verified.

The game intentionally uses local single-player saves without cloud synchronization, multiplayer, anti-cheat, official Pokémon battle fidelity or official game mechanics.

CI configuration is in [build.yml](.github/workflows/build.yml). See the repository's Actions tab for the current run rather than treating this document as a live CI status indicator.
