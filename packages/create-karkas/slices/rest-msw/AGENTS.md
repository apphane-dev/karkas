## REST and MSW

The entity owns its endpoint, response parser, fixtures and matching request handlers.
Keep filters and form state in the page. Validate outside data at the client boundary.
Use a Reatom async computed for a read and a named action for a write. Pass cancellation
to fetch. Distinguish loading, empty results and failures.

Start MSW before the first mocked request. Use the same client and HTTP contract for
fixtures and real requests. Test errors at the HTTP boundary. Keep mocks out of production.
