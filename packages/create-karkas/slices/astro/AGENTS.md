## Static pages with Astro

- Give each public page a stable URL. Render the content and navigation as HTML at build time.
  Verify the primary path with JavaScript disabled before adding client behaviour.
- Keep shared facts in one data module. Give each locale the same typed content shape.
  Keep page copy in `src/data/` and let page templates own markup and metadata.
- Use native controls and CSS tokens. Add a client island only for an interaction that needs one.
  Check keyboard focus, headings, links and both narrow and wide layouts.
- Keep private form processing in a separate endpoint. A static build cannot handle a POST.
  Where forms matter, support a normal submission before adding script feedback.
