# Danish player spelling variants — 2 January 2027

The legacy Danish catalogue and accepted Basketligaen box scores used separate IDs for the same people. Differences included Danish characters, omitted middle names and spelling errors. Strict roster identity checks correctly avoided guessing, but also left genuine duplicates separate.

The reviewed crosswalk in `euroscout-identity-bio.js` links 104 confirmed people, removing 106 extra identities in the checked catalogue. It covers all 12 Danish teams. Examples include Otto Jernberg Sorensen / Otto Jernberg-Sørensen, Malther / Malthe Aabling, Kuluel Mading / Madding, Willas Moller / Møller, Niklas Peterson / Niklas Berger Petersen and Jonas Hom / Holm. Two pre-existing aliases for Oscar Jørgensen and two for Jonas Holm remain attached to their respective complete profiles.

Evidence came from the official Basketligaen squad directory (`/api/sports-v2/athletes/by-team-uuid/{teamUuid}`), accepted official box scores (`/api/gameday/boxscore/{gameUuid}`), and the existing catalogue and profile links. Every reviewed entry retains its exact official person ID, original catalogue IDs, evidence URL and preferred existing profile ID. The official squad pages can be reached from [Basketligaen's team navigation](https://www.basketligaen.dk/).

This is an explicit provider ID crosswalk, not a fuzzy-name merge rule. A later daily statistics import joins by the stable Danish person ID even when its local statistics ID or club stint changes. Other providers with the same numeric person ID are unaffected. An explicit user-selected merge survivor still takes priority; otherwise the prior complete profile remains the default ID for notes and edits.

No source rows, biographies, statistics, game logs, photographs, saved jersey numbers or private records are deleted or rewritten. Existing aliases continue to resolve, and the shared profile reads their saved notes and manual edits. Season and club-stint samples remain separate statistics samples. No cloud-state replacement or database deletion is required, so notes entered during the update are not overwritten.

Unresolved candidates remain separate:

- Marius Larsen is not either Magnus Larsen.
- The two legacy Magnus Larsen profiles and Magnus Langager Larsen have conflicting identity evidence; no blanket surname merge is applied.
- Aleksa Veljic and Balša Veljić are different players.
- Mads Daugaard has conflicting age/height evidence between the old import and the official current squad. His biographies are not silently combined.
- The Björn Merkx / Merckx candidate has conflicting birth-year and nationality evidence. No name-only merge is applied.

Validation uses the complete protected catalogue in an isolated browser, including all 12 Danish matchup rosters and the saved record aliases. Tests also cover new daily import IDs, separate club stints, similar namesakes, provider namespace isolation, existing profile preference, unchanged statistics and additive note access. Private snapshots stay outside the repository.
