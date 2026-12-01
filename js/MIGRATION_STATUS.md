# Migration Tasks Remaining

## TODO list

**Layout cleanup:**

Goal: a clean base before layout changes (screen real estate, sizing) start. The 2026-12-01 pass merged duplicate CSS rules with no visual change (checked with `npm run layout:snapshot`), removed the home page's `.section-title` wrapper, and removed duplicate toolbar labels. Use the layout snapshot to confirm each step below changes nothing unintended.

- Structure
  - Sidebar: about ten `<nav>` landmarks, one per catalog group, inside an `<aside>` already labeled "Clan navigation". Use one `<nav>` around Overview and all groups. Tests find groups as named navigations (`getByRole('navigation', { name: 'Activities' })`) and need updating.
  - `SealTable.vue` writes the "Guardian" and progress header cells twice, once per header-row layout.
  - The footer is inside `<main>`, so it is not the page's footer landmark. Moving it out needs layout changes.
  - `MembersPage` copies the page-heading markup instead of using `PageHeading`. Its inner `<div>` only matters in `PageHeading`, where `.seal-heading` is a flex row. Share the heading or drop the copy's wrapper.
  - Not yet reviewed for hard-copied or unneeded wrappers: `ClanPicker`, `RecordDetails`, `GuardianDetails`, `CharacterDetails`, `CompletionDetails`, `SyncDetails`, `TooltipLayer`, `ViewTabs`, `PlayerAffiliations`, and the rest of `MembersPage`. Wrappers that matter elsewhere can stay.
- Semantics not yet reviewed: `<section>` for page headings (`<header>` may fit), the `tooltip-only` buttons with `tabindex="-1"`, the `role="grid"` table, `small`/`strong` used for styling, and members table cells.
- Sizing and positioning dependencies (review so later layout work starts from one consistent approach):
  - Script-measured sizes fed back into CSS: `--group-header-height`, `--player-column-width`, `--header-height` (ResizeObserver). Sticky offsets depend on them; the empty table's group titles settle only after a late measurement.
  - Paired hard-coded sizes: `--category-header-height: 32px` inline in `SealTable.vue`; `.empty-state-content`'s `calc(100cqi - 2px)` assumes the table border; the sync dot's `left: -26px` matches `.sync-strip`'s `margin-left: 26px`.
  - Stacking: 12 `z-index` values (1, 2, 3, 30, 39, 40, 100) with no documented order.
  - Breakpoints: 700, 1100 and 1600 px, plus one `650px` query.
- CSS organization (after components settle)
  - Table rules are scattered through `style.css`. Group them into one "Progress table" section, as the app frame section was. Moving rules changes their order, so check one group at a time.
  - About 146 hard-coded colors with only a few variables (`--ink`, `--muted`, `--line`); consider color tokens.

**Performance (after cleanup):**
- Check resource usage and for any hot spots
  - Page responsiveness can be lower than ideal. For instance the "All lifetime" tab takes maybe 0.3-0.6s to load. It is about 200 columns wide. It's responsive once loaded.
    - Could show a loading overlay while waiting for replacement table
  - During a refresh, the app can stop responding for a couple seconds. Updates have made this much less common because it now avoids unnecessary work when the data hasn't changed.
  - Bundle size check
  - `rows` still rebuilds every player when one profile arrives. A per-player cache keyed on the profile object may help; measure first.
  - `hasDuplicateTriumphs` builds a page's seal twice per call, and the sidebar calls it for many links. It could be worked out once per definitions load.

**Test infrastructure:**
- Parallel browser runs work after the container rebuild (1 GB `/dev/shm`): `--fully-parallel --workers=2` runs the suite in about a minute, with over 3 GB of memory left. Try more workers only if needed.
- Playwright's WebKit now runs here (WebKit 27.2, Linux build); add a temporary config with a `Desktop Safari` project to use it. It did not reproduce the Safari 26.5 clan-name bug, so it does not replace checking in Safari.
  - One test still fails in WebKit: "seal summary columns have normal dividers and the table clips rounded corners". `elementFromPoint` just inside the table frame's rounded top-left corner finds an element, so WebKit's hit-testing may ignore the rounded clip. Check in Safari whether the corner looks clipped after scrolling the table slightly; if it does, make that assertion engine-aware.
- Browser tests do not catch positional regressions: they passed while 7 unrelated `top` values were wrong. The opt-in layout snapshot (`npm run layout:snapshot` / `layout:compare`, see README) now covers refactors; position checks for key frame elements in the normal suite are still worth adding.
- Split `tests/browser/tracker.spec.ts` (78 tests, ~6,600 lines) by area, which also lets parallel runs help.

## Revisit list

Deferred polish and interaction design; these are not for immediate implementation.

### Navigation
- [ ] Consider distinct subtitles for overview sections when they add useful context.
- [ ] Revisit activity / page-type breadcrumb dropdowns when more page types are added.
- [ ] Consider how to explain ordering and relationships within categories, including expansion releases, mid-year releases, and multiple seals from one expansion; avoid implying that each page is a separate expansion.
- [ ] Make pages more searchable (find a page or tab by relevant names)
  - [ ] Could also support searching for a triumph
- [ ] Allow finding a page via multiple interaction paths (e.g. from a list of all badges vs the tab for a badge on raid or expansion) (Might be part of a larger reorganization, such as allowing viewing triumphs / medals in the hierarchy the game natively uses as a second view.)
- [ ] Is a hash (`/#/foo/bar) really the right approach instead of using normal paths?
- [ ] What is the "homepage"/overview? Especially if the visitor is logged out and hasn't selected a clan
- [ ] Is the seals overview privileged on the homepage or in the sidebar?
  - [ ] Can it link out to the specific pages for the seals? If so, how do we avoid doing that in a weird way where cells can be tapped for a tooltip or as a jump?

### Planning Usability
- [ ] Allow pinning guardians to the top?
- [ ] Something to "pull forward" all columns that someone is missing. Might need to break the top-level table headers
- [ ] Indicate online players?
- [ ] Indicate the player logged in to the app
- [ ] Optional "focus" mode? Maximizes the table and minimizes everything else.

### General GUI
- [ ] Images popping in might change the homepage tile sizes or other things, just slightly.
  - [ ] The clan icon should be all or nothing when it loads.
- [ ] Tell keyboard users the progress table supports arrow keys, Home, and End (for example, in the table footnote).
- [ ] Give the members table the same single-Tab-stop arrow-key navigation as the progress table.
- [ ] Revisit table overscroll appearance, especially Safari's rubber-band effect. Moving the border onto the table substantially improved it; the current result is acceptable for now.
  - [ ] Page right-edge overscroll still uses a uniform browser canvas color rather than matching header/content bands. Oversized header/page paint extensions did not fix it and were reverted after a jitter report. Favor stable native scrolling over more paint/compositor workarounds.
  - [ ] Consider making the table rubberband shift the opposite edge into its margin? Might not be possible.
  - [ ] Consider making the scrollbar for the other dimension track with the table rubberbanding overscroll content. Might not be possible.
  - [ ] The table corners might not behave well: overscroll so the top of the table is "low" and then scroll to see more on the right. The rounded corner lets the top border of the other cells to go past it.
- [ ] Retest page overscroll jitter after updating Safari (see "Overscroll jitter investigation — 2026-11-01"). Sideways snapping follows back history in the tab; top snapping happens on any vertically scrollable page. If it persists, file with Apple using a plain 3000 px page with no stylesheet or script, opened in a fresh tab.
- [ ] Shrink tooltips and review their information density. Keep them useful for quick inspection without obscuring large portions of the table.
  - [ ] Overall compactness can also be considered. For reference, the PHP version for Rivensbane seal and the current 27-member Anomaly clan fits with plenty of vertical margin and a small amount of horizontal margin on a full screen view. Someone might like more breathing room, but likely not at the cost of difficulty of use. So usability features like pinning some players or a compactness toggle could allow a view that is less compact.
  - [ ] Can also have a setting to show counts instead of checkmarks
  - [ ] Sizes to revisit with that work, testing across window sizes: font sizes have no shared scale (about 7–12 px one-offs), the table scroller is capped at `65vh`, table header cells use `min-width: 108px` / `max-width: 160px` under automatic table layout, and `h1` uses `clamp()` with a phone override.
- [ ] Remove or redesign click-on-cell behavior. The current pinned detail panel is provisional. Possible actions include navigating to a player page or opening a modal with richer triumph/collectible details, such as relevant YouTube guides. Exact action, context, and content sources remain undecided. May depend on tap vs click.
- [ ] Show guardian last login in tooltip?
- [ ] Move or shrink headers? Main header can be shorter on desktop. Search and sort might or might not be collapsible or otherwise shrink out of the way. Left sidebar could show icons when collapsed, but site navigation needs to be figured out first.
  - [ ] Icons could be added to the sidebar in general.
- [ ] Consider optional per-clan styling for the page, based on the clan's colors.
- [ ] Option to show progress without gilding. Could also allow a "full completion" mode that includes day 1 or any other excluded entries.
- [ ] Should seals with lower requirments than 100% of triumphs calculate differently or have a toggle for how that is handled?
- [ ] Show score, rewards, or other details on triumph heading tooltips. Could show preview of armor or weapons.
  - [ ] Do any ghost mods still expire? Can show energy needed either way.
- [ ] Fix tab order for header subcolumns to follow the parent column header?
- [ ] Link back to the repo from the site
- [ ] Add a credits page to the website

### Possible Additional Pages
- [ ] Double check for any signs of season-by-season guardian rank history. Game might only show immediate past season to the player themself. Or it could be a feature only for a logged-in player.
- [ ] Any data for Event Homes?
- [ ] Remaining candidates from the original Other section
  - [ ] Potentially: the unimplemented (or maybe partially implemented) milestones page (might or might not require being logged in, at least for some info)
  - [ ] Potentially: other medals
  - [ ] Seasonal challenges might look different now. Certainly, the old seasons have been removed. Challenges might exist in a "non-season" way now
- [ ] Check for data not made visible by this site
  - [ ] For instance, metrics

### Lower priority
- [ ] Popup sign-in is possible: relay code/state to the opener tab via BroadcastChannel (not window.opener; Bungie may set COOP), exchange in the original tab, keep the redirect as fallback.
  - This is a nice-to-have so that the site doesn't need a reload on auth.
- [ ] Consider additional text overrides for poor descriptions on seals, collections, etc.
- [ ] Consider a new favicon?
- [ ] Review the TODOs and notes in the PHP files for any ideas not carried forward
- [ ] If viewing lots of clans and players, should we do any automated cleanup of the db?
- [ ] How to handle the members page. It might remain on a "hidden path" or require being logged in as someone in the clan (when that is supported), since it lists entitlements and similar things.
- [ ] Consider supporting showing platform-specific friends, not just Bungie friends. This appears to require a recent login session from that platform.


## Known quirks

Observations and uncertainties to retain; no immediate implementation is planned.

- **Character-scoped triumphs show the best whole record.** For each triumph, the site selects the character record with the highest aggregate progress; it does not merge objectives across characters. The user recalls that the game may display this best-record result across all characters, but that recollection is unverified. This can matter for requirements such as collecting feathers x/9 when all feathers must be collected on one character: the summary does not show how the other characters differ. Low priority: consider an indication of differing character records or a per-character breakdown when such differences exist, without implying that progress can be combined. Some separate options: "debug" alert in html or console when this is noticed, possibly for noting in the page json; automatically showing on the cell for the affected player; labelling the column automatically or from the json.
- Catalysts with "Insert the catalyst" objective typically or always require a count of 2. Why? The measured value might actually be "bool acquire catalyst" + "int insert count" or something like that.
- Some exotic weapons, have two versions for ownership. See Wish-keeper, Barrow-dyad, Whisper of the Worm, etc. One is the plain exotic weapon and the other is the craftable version. We could consider labeling which is which in the future, if know the situation.
