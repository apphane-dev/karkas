import { defineConfig } from "astro/config";

export default defineConfig({
	site: "https://karkas.apphane.dev",
	base: "/",
	trailingSlash: "ignore",
	build: {
		format: "directory",
	},
	outDir: "../.var/dist/site",
	cacheDir: "../.var/astro",
	vite: { cacheDir: "../.var/vite" },
	devToolbar: { enabled: false },
	server: { allowedHosts: true },
});
