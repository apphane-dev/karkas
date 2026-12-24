## REST and MSW

The client reads `GET /api/questions.json`. Development uses a local MSW handler.
Without an API origin the build reads a bundled sample. Set `VITE_API_ORIGIN` to
a real API origin before starting development or building. The endpoint must return
string fields `focus` and `reflect`.
