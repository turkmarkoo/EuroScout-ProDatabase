# Nitra Blue Wings roster identity correction

The protected Slovak roster supplement supplies 15 Basketliga person IDs with surname-first names and no birth years or portraits. Those registrations were listed separately from the complete FIBA profiles in the scouting matchup.

The reviewed crosswalk in `euroscout-identity-bio.js` joins each of those exact provider IDs and its domestic statistics row to the corresponding existing FIBA person. The complete profiles remain the same people; the sparse entries become aliases. Domestic imported names use the existing given-name-first spelling. There is no global surname or fuzzy-name merge.

All original record IDs remain available to reports, viewing history, jerseys, ratings, images, manual overrides and saved sessions. No player or private record is deleted. Game logs and averages remain separate by competition; overlapping totals are not added. No protected roster or scouting text is committed to this repository.

Evidence: user-confirmed duplicate roster; protected DragonsData and schedule/roster supplements generated 26 December 2026 at 15:40 UTC. Each pair has the same full-name tokens, Nitra club and matching jersey, with exact Basketliga roster-to-statistic IDs and FIBA person IDs. The source URLs are https://www.basketliga.sk/ and https://www.fiba.basketball/en/events/fiba-europe-cup-26-27/teams/nitra-blue-wings.

Validation: the focused Nitra regression checks all 15 groups and retains biographies, images, notes, both competition stat lines and every source ID; unrelated matching names stay separate. Existing automatic identity, Bonham identity, FIBA source identity, club roster and matchup biography tests pass. A protected-data offline application check verifies the actual roster and saved record links before publication.
