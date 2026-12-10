# First-load catalogue

`data/data-browse.json` is generated only from the public `data/data.json` core.
It retains every public player ID, identity field, statistical average, percentile
and source reference. Game logs and league game lists arrive with the full core.
Private workspace snapshots and DragonsData feeds must never be build inputs.

After changing the public core, run:

```
node scripts/build-browse-core.cjs
node --test tests/browse-catalogue.test.cjs tests/access-startup.test.cjs
node tests/ncaa-profile-loading.cjs
```

The tests verify the source hash and field-by-field equivalence for every public
player. The browse-ready event allows profile links to open while the private
seed, current stats and full history are still pending. Full catalogue readiness
is kept separate. The UI labels pending history and additional incoming players.
Background swaps wait for open profile editors and preserve the tab and scroll
context. Access verification, private notes and assignments still load through
the authenticated workspace before browsing.
