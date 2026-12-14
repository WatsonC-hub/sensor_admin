@AGENTS.md

# Sensor app (sensor_admin)

A React + TypeScript app that Watsonc uses to manage environmental monitoring stations. Users work with locations and timeseries, take control measurements, do inspections, run QA, and plan field trips. The UI language is Danish.

- Domain vocabulary: see `CONTEXT.md`. Use those terms, and add new ones there when a feature introduces them.
- Architecture decisions: `docs/adr/`.
- Feature descriptions: Linear issues in the project **Field - Generel** (team Watsonc).

## Domain terms in code

`CONTEXT.md` is the glossary. The code often uses older or English names for the same concepts. New code should use the `CONTEXT.md` term or its direct English equivalent. Never introduce the word "station": it can mean a tidsserie, a lokation or an opsætning. Keep legacy names until you touch that code substantially.

| Term | Code names today |
|---|---|
| Tidsserie | `ts_id`, `timeseries`, `station` |
| Lokation | `loc_id`, `location` |
| Terminal | `terminal_id`, `terminal_type` |
| Sensor | `terminal_id` + `sensor_id` |
| Udstyr | `unit`, `unit_uuid` (one per `signal_id`) |
| Sensortype | `sensortypeid`, `sensortypename` (must equal `tstype_id`) |
| Hjemtagning | `end_unit_history_batch`, `change_reason` (årsag) |
| Handling | `action`: `DO_NOTHING`, `CLOSE_UNIT`, `CLOSE_SENSOR`, `CLOSE_ALL_UNITS`, `CLOSE_UNIT_INVOICE`, `CLOSE_INVOICE_ADD_INVENTORY` |
| Overført fakturering | `inherit_invoice` |
| Terminal-ID | `terminal_id` |
| Tidsseriestatus / Lokationsstatus | backend flags `not_serviced`, `inactive_new`, `in_service` (combined in `src/features/notifications/Utils.tsx`) |
| Anlæg | `plantid`, `plantname` |
| Pejlestatus | `BoreHoleFlagEnum` |
| Projektejer | `org_id_owner`; drives `can_edit` on opgaver |
| Ansvarlig | `assigned_to` |
| Uplanlagt | opgave with `itinerary_id === null` |
| Calypso ID | `calypso_id`, `labelid` |
| Pejling | `kontrol`, `pejling`, `measurement` |
| Korrektionsomfang | `useforcorrection` (`correction_map` in `src/consts.ts`; 0 = kontrolpejling) |
| Korrektionstype | `correction_type` (`translation` = parallelforskydning, `scale` = lineær korrektion) |
| Driftpejling | `service` on a pejling |
| Tilsyn | `service`, `tilsyn` |
| Målepunkt | `watlevmp`, `maalepunkt`, `MP` |
| Opgave | `task`; `is_created` is true for an oprettet opgave, false for a notifikationsopgave |
| Feltarbejde (opgavestatus) | `status_id = 2` (`StatusEnum.FIELD`) |
| Tur | `itinerary`, `trip` |
| Tilknytning | one row in `itinerary_loc_id_history` (`start_event`, `end_event`); active ones via the view `itinerary_loc_id_relation` |
| Afsluttet tur | `completed`, `completed_at`; Afslutningsårsag is `completion_reason` (derived) |
| Nøgle / adgang | `location_access` |
| Parkering | `parking` |
| Serviceansvar | `is_customer_service` |
| Egen service | `has_own_service` |
| Kontrolhyppighed | `controls_per_year`, `yearly_controls`, `ServiceInterval` |
| Forvarsling | `lead_time` |
| Løsningsfrist / SLA | `sla`, `days_to_visitation` |
| Tjekliste | `stationProgress`, `stamdata/progress` |
| Synlighed | `requires_auth` (kræver login), `hide_public` (skjult offentligt) |
| Algoritme | `algorithms` ("Advarsler" in the UI) |
| Justering kinds | `confirm`, `remove`, `bounds`, `correction` |
| Tidsserietype | `tstype` |
| Lokationstype | `loctype` (9 = Boring) |
| Projekt | `projectno`, `initial_project_no` |
| Funktionsadgang | `user.features.*` |

## App shape: one page, map with windows

The whole app is a single page: a map background with windows on top, and each feature lives in a window (see ADR 0001).
- `src/features/tasks/components/Overview.tsx` decides which windows to show, using `src/components/ui/WindowManager.tsx` (`WindowManager.Window` with `show` and `priority`).
- **Navigation changes state, not the URL.** Use `src/hooks/useNavigationFunctions.ts` (`location`, `station`, `boreholeIntake`, `home`, `createStamdata`). It writes to the zustand display store in `src/hooks/ui.ts` (`loc_id`, `ts_id`, `boreholeno`, `intakeno`, `itinerary_id`, …).
- The window for a lokation or tidsserie is the **lokationsvindue**. Its left-side page menu is the **lokationsmenu** (code: `StationDrawer`, `src/features/station/`). These are UI names, not domain terms.
- `src/Router.tsx` has only a few routes: `/` (Home), `/stamdata` (opsætning), `/:labelid` (QR scan), and a catch-all that redirects to `/`. Don't add routes for features; add a window instead.

**Legacy structure:** `src/pages/admin/*` and `src/pages/field/*` are left over from when the app had separate Field and Admin pages. Much of that code is still imported, but the split means nothing now. Don't copy the structure and don't add to it. Put new code in `src/features/<feature>/`, and move legacy code there when you touch it substantially.

## Conventions
- **Imports:** use the `~/` alias for `src/`.
- **Feature folder:** `src/features/<feature>/` holds `api/` (query and mutation hooks), `components/`, and optionally `types.ts`, `schema.ts` and `helpers.ts`. Look at `src/features/tilsyn/api/useTilsyn.ts` before writing a new API hook.
- **Server state:** TanStack Query on top of `src/apiClient.ts` (axios, baseURL `/api`).
  - Define `queryOptions(...)` at module level, then expose it through a `useX()` hook.
  - Query keys come from `src/helpers/QueryKeyFactoryHelper.ts`. Don't write inline key arrays in new code.
  - For invalidation, mutations set `meta: {invalidates: [queryKey]}`, which the global handler in `src/queryClient.ts` acts on (a query matches when every part of the invalidated key appears somewhere in its own key; it is not a prefix match). Use `optOutGeneralInvalidations` to skip the general invalidation.
- **UI state:**
  - Selection and navigation: the zustand store in `src/hooks/ui.ts`.
  - Other client state: jotai atoms in `src/state/atoms.ts`.
  - URL params: nuqs, in `src/hooks/useQueryStateParameters.ts`.
  - Required ids from context: `useAppContext([...])` in `src/state/contexts.ts`.
- **Forms:** react-hook-form + zod. Prefer the typed form helper in `src/components/formComponents/Form.tsx` (`createTypedForm<T>()`) over the older `FormInput`/`FormTextField`.
- **Tables:** material-react-table through `src/hooks/useTable.ts`. Persist table state with `src/hooks/useStatefulTableAtom.ts`. Desktop and mobile usually have separate `*TableDesktop.tsx`/`*TableMobile.tsx` files.
- **Responsive layout:** use `useBreakpoints()` (`isMobile`) for layout differences.
- **Styling (MUI v9):** put style values in `sx`. On `Typography`, use the `color` prop only with a palette key (`primary`, `secondary`, `error`, `textSecondary`, …). MUI silently ignores anything else (`"white"`, `"text.secondary"`, `"secondary.main"`), and the type check won't catch it, so use `sx={{color: …}}` for those.
- **Toasts:** react-toastify. User-facing text is in Danish.

## Commands
- `vp install`: install dependencies
- `vp dev`: start the dev server
- `vp check`: format, lint and type check (run this before you call work done)
- `vp run typecheck`: type-aware lint
- `vp run build`: production build

There is no test suite yet. Verify UI changes by running the app.

## Ture (itinerary)

Turhistorik is WAT-975, and tidsregistrering på ture (not built) is WAT-976. Frontend: `src/features/itinerary/`. Backend: `python_api`, `app/sensor_admin/tasks/itinerary/` (data model in ADR 0002). Three views in `sensor_drift` hold the rules shared by the queries: `besoeg` (one row per pejling, tilsyn, udstyr set up or taken home), `itinerary_tilknytning` (each tilknytning with `is_open`, `window_start`/`window_end` and flyttet/flettet) and `itinerary_overview` (each tur with its counts and Afslutningsårsag). Their SQL is in WAT-975; a change to them is run by hand on the shared database.

- **One writer.** `tasks/itinerary/utils.py` in python_api is the only code that opens or closes tilknytninger in `itinerary_loc_id_history`, through the `ItineraryHistoryItems` model. Endpoints, pejling, tilsyn and udstyr set up or taken home call it (`end_link`, `close_check`, `release_open_links`, `open_link`, `count_late_work`).
- **Old row shape kept.** `done` keeps its old meaning: true when no opgave at the lokation is left in Feltarbejde, whatever status the last one moved to (Kontorarbejde and Afventer too), so a new row can be `done = true` and `fjernet`. It never means "visited"; read `end_event` for that. Removing or moving a lokation inserts a row without a tur after it. How a tilknytning ended lives in `end_event`/`ended_at`/`ended_by`. Open (`itinerary_tilknytning.is_open`) means the lokation's newest row, with a tur, `done = false` and no `end_event`. The view `itinerary_loc_id_relation` is unchanged and still means "which tur is the lokation on now", with one catch kept from before: ending a tur by hand leaves its released rows as the newest row with `done = false`, so the view can still point at an afsluttet tur. Filter on `task_itinerary.completed` when that matters.
- **Besøgt rule.** A tilknytning ends besøgt when the lokation had a besøg inside its window: a pejling (`timeofmeas`), a tilsyn (`service.dato`), or udstyr set up or taken home (`unit_ts_history.startdate` / `enddate`, only times that have passed); otherwise fjernet (or frigivet when the tur is ended by hand). Changing an opgave's status is not a besøg, not even to Færdiggjort or Aflyst: it is often done from the office. Every tilsyn counts, also a visit where nothing could be fixed; every pejling counts, since we can't tell afterwards which notifikation it cleared. But only a tilsyn with batteriskift triggers `close_check` (it's the only tilsyn that clears an opgave), so a plain tilsyn never ends a tilknytning by itself. **Window:** from the start of the minute the tilknytning started (`window_start`; `timeofmeas` and `dato` are stored to the whole minute, so a pejling saved as 10:15:00 counts for a lokation added 10:15:40) until 1 hour after it ended (`window_end`), and never past the lokation's next tilknytning on a tur. Saving a besøg after the tilknytning ended (pejling, tilsyn, udstyr set up in `create_station` or `unit_history_batch`, taken home in `end_unit_history_batch`) turns a fjernet or frigivet ending into besøgt (`count_late_work`). This doesn't afslut an active tur or change the Afslutningsårsag. `has_besoeg` (backend) decides the ending; the Forløb (`buildForloeb`) shows the same besøg. Opgaver lukket are still shown in the Forløb (from the tilknytning's exact start); one closed before the lokation had a besøg on the tur is shown as "uden besøg på turen". Udstyr events come as one row per tidsserie, are shown as one "Udstyr opsat / hjemtaget / udskiftet" line per besøg, and are counted once per lokation and time in the projekt summary.
- **Worked out, not stored:** Afslutningsårsag (`completion_reason`: manuel when "Afslut tur" released a lokation, read from the rows that ended at the tur's end: `done = false` and no row after them; a `close_check` ending sets `done`, a removal inserts a row after. flettet when a row on the tur ended flettet_ud or was followed within 5 seconds by a row starting `flettet_ind`. Change the view `itinerary_overview` if `release_open_links`, `end_link`, `insert_left_marker` or the merge endpoint change how they write rows), flyttet and flettet (`itinerary_tilknytning.moved_to_*`: a fjernet row followed within 5 seconds by a row on another tur, or a flettet_ud or besøgt row followed by a row starting `flettet_ind`; `moved_by_merge` tells them apart), and the projekt of each Forløb event (udstyr mounted at the time, else `initial_project_no`).
- **Old rows.** Rows written before the new backend reached production have no `end_event`, or one set afterwards by a one-off backfill script. Those scripts are not in either repo. Until production runs the new backend, the old API keeps writing such rows, so the backfill must run once more after the production deploy. On old rows `done = true` means the lokation had no opgave left in Feltarbejde, not that it was visited: moving the last opgave to Kontorarbejde or Afventer from the office also set it, and so did work done after the tur had been ended by hand. Judge old rows by the besøgt rule, never by `done`. The shared database is changed only by the user; query it read-only.
- **Cache.** Anything that can close a tilknytning or change its ending (opgave patch, pejling, tilsyn, udstyr set up or taken home) invalidates `Itineraries.all()`, which also refreshes history, links and Forløb (their keys contain both parts of it). Editing or deleting a pejling or tilsyn invalidates it too, since the Forløb changes.
- **Known limit: endings are only upgraded.** A tilknytning's `end_event` is set when it ends. A newly saved besøg inside the window or the buffer turns fjernet or frigivet into besøgt (this also covers one synced late from offline), but nothing turns besøgt back: editing or deleting a pejling, tilsyn or udstyr row, or editing its time into the window, is not taken into account, while the Forløb matches besøg by their time and does show them. Endings stored before the besøg rule changed (11 Dec 2026), where a closed opgave alone made a lokation besøgt, are not corrected by the code; that needs a data script. The two can then disagree.

## Workflow for new features
1. Sharpen the idea (`/grilling`), and optionally prototype it (`/prototype`).
2. Describe the feature in a Linear issue in **Field - Generel**: Danish, non-technical, written for the field users (goal, how it works, rules, what's left out). Add any new terms to `CONTEXT.md`.
3. Plan in plan mode, then build on a feature branch off `development`.
4. Run `vp check`, then verify in the running app.
5. Review with `/code-review`, and `/simplify` if needed.
6. Capture what you learned:
   - Update the Linear issue if what shipped differs from it.
   - Add an ADR only if the decision is hard to reverse, would surprise a reader, and involved a real trade-off.
   - Update this file if a new convention appeared.
