# Homepage design lab

From the repository root run `python3 -m http.server 8176 --bind 127.0.0.1` and open [the gallery](http://127.0.0.1:8176/design-lab/preview.html). Keep the server running during review. Append `?view=a`, `?view=b`, `?view=c` or `?view=d` for a standalone candidate.

Use Desktop or Mobile to change both thumbnails and live comparisons. The two selectors beneath the cards switch the embedded pages independently. Favorites stay in this browser on this origin. Click a title to review at full size.

D.2 is the active prototype. A–C are preserved references and link directly to existing site routes. D also previews nine themed detail pages using the current built HTML. Its Diagnostic Odyssey detail page includes a device viewer and a direct survey methods anchor. The default comparison is D alongside A. Project details, the award attribution and portraits come from the existing public content. The drawings are conceptual. D.2 uses Chrome captures of the public Diagnostic Odyssey [burden](https://diagnostic-odyssey-psi.vercel.app/burden), [local context](https://diagnostic-odyssey-psi.vercel.app/local-context) and [pilot](https://diagnostic-odyssey-psi.vercel.app/pilot) screens from December 15, 2026. Filenames include the viewport width. These are static views of the default application state. The launch link opens the interactive application at the selected step.

The supplied review specifies Ian Liu, MS for formal listings. D.2 applies this in the preview layer, leaving production records, award wording and author strings intact. Research summaries are drawn from the public project content in the repository. Keep the evidence panels in sync with those records when updating the design.

The gallery JPEGs show 1440 × 1000 and 390 × 844 Chrome viewports with reduced motion. The current-site thumbnails use fallback fonts with external requests disabled. Live frames render the current checkout. Refresh the matching JPEGs after changing a candidate.

All lab files are independent of the production build. Keep this directory on the exploration branch and port only the chosen direction into production templates in a later change.
