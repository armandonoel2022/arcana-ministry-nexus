- The Supabase client wraps fetch with a timeout (short for REST/auth, long for storage/functions) and `useAuth` falls back to the device-cached profile after a few seconds; why: a slow free-tier database must never leave users stuck on "Cargando...".
- Keep exactly one pg_cron job per edge function and an hourly cleanup of `net._http_response`/`cron.job_run_details`; why: duplicated per-minute jobs and log bloat saturated the free-tier database.
- Use shared image and text delivery helpers for overlays, retaining native sharing and browser download/clipboard fallbacks; why: browser capabilities differ and canvas downloads must release object URLs.
- Keep access-page controls in normal document flow inside a scrollable viewport, with login and registration selectors above the form; why: fixed-height forms and gesture-triggered panels hide essential actions on small screens.
- Animate page, tab and shared-element changes through `runViewTransition` in `src/lib/viewTransition.ts`; why: it falls back to an instant update on browsers without view transitions and respects reduced motion.
- Read member names, photos, roles and today's leave status through `useMemberDirectory` (RPC `get_member_directory`), and render selectable members with `MemberChoiceCard`; why: hardcoded rosters drifted from the members records and the `members` table is not readable by regular accounts.

- Keep ministry assignments in `member_ministry_roles`, separate from account access roles, and save member details with `save_member_with_roles`; why: multiple ministry functions must not grant privileges or partially overwrite the record.

- Query MusicBrainz through the authenticated musicbrainz-search function, not directly from the browser; why: requests must identify ARCANA with a User-Agent and validate the administrator role.
