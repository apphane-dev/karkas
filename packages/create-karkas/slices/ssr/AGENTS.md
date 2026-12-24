## Server rendering with React

Create one Reatom frame per request. Parse route input once. Render the page in that frame
and restore only the public initial values before hydration. Never put credentials or
private records into the HTML. Escape serialized data for its HTML context.

Check concurrent requests with different inputs, the first HTML without scripts and the
first interaction after hydration. Keep browser storage and live subscriptions on the client.
