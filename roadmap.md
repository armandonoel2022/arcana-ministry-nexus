- [x] Improve overlay image downloads and sharing fallbacks for web browsers.
- [x] Keep overlay actions reachable on small screens.
- [x] Verify isolated overlay downloads, sharing and dismissal in Chromium.
- [ ] Verify automatic overlay delivery with a signed-in account — blocked because the user-managed authentication service cannot supply a test session.
- [x] Make registration prominent and remove the overlapping return panel on the access page.
- [x] Verify access-page navigation on desktop and mobile.
- [x] Request publication of the web changes at the connected domain; deployment was scheduled.
- [x] Redesign the song list and song details after the reference image, with edit/delete only for administrators under a ⋮ menu.
- [ ] Verify the redesigned repertoire as a signed-in administrator inside the app — blocked because no test session can be created for the user-managed sign-in.
- [x] Crossfade between pages and tabs, and shared photo/title transition when opening a song.
- [x] Replacement lists show the photo saved on each member's record.
- [x] Inactivate a member from the members list with a reason; reasons visible to administrators and leaders only.
- [ ] Verify the inactivate action and the replacement photos as a signed-in administrator — blocked because no test session can be created for the user-managed sign-in.
- [x] Voice, musician, multimedia and director replacement lists read members, groups and leave status from the saved records; members on leave show a grey photo and a leave label and cannot be picked to cover.
- [ ] Verify the replacement lists as a signed-in member inside the app — blocked because no test session can be created for the user-managed sign-in (checked with simulated data only).
- [ ] Service overlay (weekend service image) still uses a fixed list of singers per group — waiting for the user's go-ahead to connect it to the saved groups.
- [x] WhatsApp images asking each leader to validate their team (directors, musicians, multimedia, Piso, voices), saved in Files.
- [x] Create and check the Dirección de Piso replacement screen with Robert, Oziel, Uziel and Ruth as director.
- [x] Let a member hold more than one role and instrument in their record, preserving existing assignments.

- [x] Generate and inspect two ARCANA walkthrough images: home/repertoire and selection/semaphore/song structure.

- [ ] Verify Piso submission/approval and multi-role saves with real signed-in accounts — blocked by user-managed sign-in; isolated browser and mocked tests passed.

- [x] Extract song lists per service, most-sung songs and possible replacements from the ministry WhatsApp chat export into an Excel workbook saved in Files (2022–2026, review copy only).
- [x] Load the clear part of the 2026 song history from the WhatsApp chat (tagged "Historial WhatsApp 2026"): 311 songs on 78 past services; 136 attributed to directors with accounts for the semaphore; medley songs counted separately.
- [x] Semaphore recognises a director's services even when the agenda spells the name differently.
- [x] Apply the user's title corrections from the reviewed workbook: 29 identified songs added to the repertoire, 117 existing songs corrected (title/artist), and the 2026 history updated (3 substitutions, 43 songs added); control sheet saved in Files.
- [ ] Finish the 2026 history: 93 titles still unanswered in the workbook, 11 lists (64 songs) without an assigned service in the agenda, and the unconfirmed replacements — waiting for the user's answers.
- [x] Add administrator MusicBrainz lookup with manual confirmation of artist, album and year; 13 tests passed, desktop/mobile checked with simulated answers, invalid session rejected by the deployed function.
- [ ] Verify a successful MusicBrainz lookup with a real signed-in administrator — blocked because the external service returned 503 during checks and no test session is available for user-managed sign-in.
- [ ] Attribute loaded history to directors without an ARCANA account (Nicolás, Denny, Eliabi, Guarionex, María) once they register — waiting for those accounts.

- [x] Show 2026 song statistics and contextual semaphore previews in general and hymn catalogs; 42 tests passed and desktop/mobile checked with simulated data.
- [ ] Verify song statistics and previews with a real signed-in account — waiting for user-managed sign-in; simulated browser checks passed.

- [x] Agenda creation offers active directors from ministry roles and previews only the unsaved service, without creating notifications.
- [x] Special services show their saved group roster and selected director; explicit Todos participation is saved separately and shows a banner without voice photos. Preview and save tests passed with simulated data.

- [ ] Service songs keep the order they were added (first added first), the order can be changed, and the offering song shows in yellow.
