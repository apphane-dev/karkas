import { defineConfig } from "astro/config";

// `mise run build` sets the output directory.
export default defineConfig({
	site: "https://karkas.apphane.dev",
	base: "/",
	trailingSlash: "ignore",
	build: {
		format: "directory",
	},
	devToolbar: { enabled: false },
	server: { allowedHosts: true },
});
