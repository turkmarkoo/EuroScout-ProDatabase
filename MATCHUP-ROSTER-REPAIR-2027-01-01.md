# Current-club consistency in scouting matchups

Scouting matchups used their own roster precedence and an unconditional international-registration fallback. This hid Stanley Whittaker from Holon and Elijah Childs from Ramat Gan, even though ProDatabase's current-club resolver placed them correctly. Older FIBA directory entries instead put them on Girona and Mykonos. The matchup directory list and jersey lookup also omitted the Israeli registration provider.

Matchups now use the same `effective26keys` assignment resolver as database browsing. Official directory rows fill an unknown assignment, while an assigned player follows the database's current club. Manual moves, free-agent and retired statuses, and NBA/G League dual memberships retain precedence. Israeli registrations and jersey numbers participate in matchup loading. Updated statistics invalidate the cached roster index through the existing deferred refresh, which waits for active editing to finish.

Official identity/club references:

- [Stanley Whittaker, Holon, born 21 October 1994](https://basket.co.il/player.asp?PlayerId=28246&lang=en)
- [Elijah Childs, Ramat Gan, born 10 January 1999](https://basket.co.il/player.asp?PlayerId=29249&lang=en)

## Verification

- Browser reproduction against revision `75f7960`: both reported players were absent from their database-assigned club's matchup roster. Six current Israeli registrations were affected in the tested bundled catalogue.
- Updated isolated browser: all 237 published Israeli registrations and all 4,460 assigned catalogue players are reachable at their resolved club. This is coverage of the test catalogue, not a claim about every private account snapshot.
- Whittaker appears once for Holon with number 31; Childs appears once for Ramat Gan with number 4, including a resumed session using saved domestic club aliases.
- Notes, revision history, ratings, statistics and saved session team keys survive roster refreshes. Manual moves and manual free-agent/retired statuses pass. A focused test preserves both NBA/G League roster memberships using the shared resolver.
- Existing Israeli roster/club-alias browser checks, BBL roster/jersey checks, FIBA identity checks, cross-competition identity audit, Nitra identity preservation, Marcus Foster identity isolation, DragonsData feed validation and matchup loader checks pass.
- The unrelated `us-current-rosters.cjs` suite fails its final height-override assertion (`206 !== 211`) on both the unchanged base revision and this branch. Its earlier dual-membership checks pass; the new focused matchup dual-membership test also passes. No height override code is changed here.

No player IDs, roster source files, statistics, notes or saved assignments are migrated or rewritten. This change only builds the matchup's in-memory roster and updates its script cache version. The registration-precedence and low-memory payload-decoding fixes remain intact.
