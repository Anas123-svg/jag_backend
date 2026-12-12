# GOSH AHU register update

The JAG-supplied Markdown table was imported as 129 source rows. All six columns are retained. Each asset has a stable `gosh-ahu-NNN` ID, existing project ID `jag-project-1`, building ID, type `AHU`, and source row reference. No historic inspection is reassigned on the basis of a name match.

- 128 rows have named locations across 13 buildings. Two missing named building records (Boiler House & East Link, Southwood Courtyard) are added if no matching building exists. Existing building IDs and archive status are retained.
- Row 129, Air Handling Unit 1.3, has no supplied floor, room, location or building. It is placed in an explicitly labelled Unassigned AHU location register; confirm its location with JAG.
- The two rows in the supplied asset list with the identical PICB AHU 2 North description are both retained as separate source records, flagged for review; use their unique register references until JAG confirms whether they represent one or two physical units.
- Two units under the existing archived Frontage Building are readable for historical reference. New inspections remain blocked for archived buildings until an authorised manager restores the building. No automatic unarchiving.
- The `goshAhuSeedVersion` migration is one-time and idempotent. Existing unrelated assets, inspection snapshots, team accounts and building edits are preserved. Existing manually registered units are not silently merged with source rows.

## Deploy

Back up the MongoDB database. Replace backend files, retain `.env` and run `npm install`, then `npm run migrate`. The normal backend startup also runs initialization/migrations. Do not reset the database or reseed destructively. Deploy backend before frontend. Restart the server, check the project directory, then allow tablets to download the revised workspace. New explicit AHU inspection requests validate that the selected asset belongs to the building and is AHU-type. Existing older/scheduled records without a unit remain available.
