# Israeli roster and club-link repair — 31 December 2026

The official Israeli roster directory is now included in DragonsData club matching. The `isr` provider resolves to the domestic `il` club keys. Exact current official aliases join provider entries to the same club registry used by database browsing, team selection and saved scouting matchups. If roster scripts arrive after the statistics feed, their aliases refresh without downloading or cloning the catalogue again.

The Israeli importer now accepts both `Total` and `Total - [club]` rows. The opening-night assertion for Christian Coleman was replaced with current coverage, season/date and game-log validation.

## Refreshed official data

- Israel: 14 teams, 237 current published profiles, 203 players with statistics and 76 distinct regular-season games, through 28 December 2026. Includes [Herzliya–Hapoel Tel Aviv, GameId 26720](https://basket.co.il/game-zone.asp?GameId=26720&lang=en).
- Four profiles omitted from the new roster publication retain their earlier statistics, source IDs and identity links as publication history. Omission does not establish a departure or free agency.
- The [official Roy Paretsky transfer announcement](https://basket.co.il/news.asp?id=87836) resolves his Ramat Gan/Ashdod registrations to the Ashdod profile. Both source IDs remain connected.
- Germany: all 18 official BBL teams refreshed; 346 published registrations, including 12 new provider IDs. No unresolved identity matches in the refresh. This is a roster refresh, not a new import of BBL box scores.

Sources: [Israeli league](https://basket.co.il/table.asp?lang=en&cYear=2027), [BBL teams](https://www.easycredit-bbl.de/saison/teams/2026).

## Preservation and validation

The committed `effective26` registration precedence and low-memory access/worker changes are retained. Historical league statistics, existing aliases, private notes, ratings and manual assignments are preserved. No protected workspace data is written by this change.

Regression checks cover current rosters, historical records, unique identities, saved fixture aliases, official/manual assignment precedence, late roster loading and Nitra identity corrections. All Israeli game-log points, rebounds, assists, steals, blocks and turnovers reconcile to the published totals. JSON and JavaScript packs match. An isolated Chrome test reproduces the former empty Herzliya/Haemek entries and then confirms one club entry for each, populated matchup rosters, preserved saved-game keys and unchanged notes/ratings. Startup and catalogue batching checks also pass.

## Other statistics-feed follow-up

A separate read-only audit used the existing DragonsData snapshot generated 30 December 2026 at 12:42 UTC. Its latest accepted game dates include BBL: 3 December; BNXT: 21 November; VTB: 27 September. These require collector coverage checks; refreshing roster registrations alone does not make those statistics current. Other sampled feeds contain December games, but a recent date is not proof that every scheduled game was imported. No unsupported statistics or guessed results were added.

The reported crash remains a Brave normal-profile issue consistent with an extension or profile problem, based on the reported successful Chrome and Brave Private tests. The responsible extension has not been identified by this repair.
