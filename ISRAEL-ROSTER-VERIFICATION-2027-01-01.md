# Israeli roster and jersey verification

All 14 official 2026/27 team pages were fetched and compared with the imported roster on 1 January 2027 at 19:44 UTC. Their active player sections contain 215 players. Every active player is imported, and every published active jersey number matches, including Rishon's number 0. No new active players or jersey changes were missing from the import.

The pages additionally list 7 inactive and 17 released player cards. Two released registration IDs (Roy Paretsky and Lucas Goldenberg) are already consolidated into their later official identities through the reviewed superseded-registration links. Their profiles and statistics remain connected. Counts of all published season cards should not be described as counts of active players.

An isolated replay using the user's saved cloud snapshot and the latest local statistics feed confirmed all 14 Rishon players and their official numbers are available. Three other season-page entries omitted by saved club settings are explicitly in their former team's Released Players section. Those saved assignments were preserved. No production account records were edited during the replay.

One remaining rendering bug was reproduced: a saved empty jersey value suppressed an available official number (Denver Jones, number 2). Empty jersey edits now mean automatic/official number. A nonempty manual number still wins, and `0` and `00` remain distinct. The jersey editor explains how to return to the official number. No saved jersey values or scouting notes are rewritten.

Browser regression checks cover all published Israeli numbers, all 14 Rishon rows, a legacy empty override, real manual editing from official number 2 to manual 7 and back to automatic 2, preserved notes, saved matchups and current-club assignments. BBL jersey fallback, NBA/G League dual membership, Israeli data preservation and matchup-loader checks also pass.

Official references:

- [Rishon roster and jersey numbers](https://basket.co.il/team.asp?TeamId=2122&lang=en)
- [Holon active, inactive and released sections](https://basket.co.il/team.asp?TeamId=2115&lang=en)

The change is limited to jersey rendering, the editor hint and the matchup asset version. Existing club-assignment precedence, low-memory decoding, automatic statistics schedules, profiles and historical statistics are unchanged.
