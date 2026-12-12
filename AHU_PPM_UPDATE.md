# AHU PPM question photo support

The existing inspection `answers` object stores optional question evidence arrays using the `<field-id>:question:photos` suffix. The API accepts up to ten valid Cloudinary image URLs for each supplemental field. Raw embedded image bytes remain rejected. Dedicated photograph and signature fields retain their original format and IDs. No database schema migration is required.

The inspection overview now exposes `supportsAhuCustomReport` based on the saved report layout; the slim overview still excludes photo arrays and template snapshots. Reports are generated and filtered in the frontend, and the custom export never mutates the saved inspection. Deploy with the companion updated frontend using existing environment variables and MongoDB database.

Run `npm test` for the three added tests (no live MongoDB needed for these tests).
