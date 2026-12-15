# Homepage design lab

From the repository root run `python3 -m http.server 8176 --bind 127.0.0.1` and open [the gallery](http://127.0.0.1:8176/design-lab/preview.html). Keep the server running during review. Append `?view=a`, `?view=b` or `?view=c` for a standalone candidate.

Use Desktop or Mobile to change both thumbnails and live comparisons. The two selectors beneath the cards switch the embedded pages independently. Favorites stay in this browser on this origin. Click a title to review at full size.

Only the homepages are redesigned. Detail links use existing site routes. Project details, the award attribution and portraits come from the existing public content. The drawings are conceptual. The Diagnostic Odyssey device switcher uses existing screenshots.

The gallery JPEGs show 1440 × 1000 and 390 × 844 Chrome viewports with reduced motion. The current-site thumbnails use fallback fonts with external requests disabled. Live frames render the current checkout. Refresh the matching JPEGs after changing a candidate.

All lab files are independent of the production build. Keep this directory on the exploration branch and port only the chosen direction into production templates in a later change.
