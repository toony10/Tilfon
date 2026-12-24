import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: { name: "core", include: ["tests/*.test.ts"], environment: "node" },
      },
      {
        // Prepared up front: finding these halfway through a run would load a
        // second copy of React.
        optimizeDeps: {
          include: [
            "axe-core",
            "libphonenumber-js/min",
            "libphonenumber-js/mobile/examples",
            "react",
            "react/jsx-dev-runtime",
            "react-dom/client",
            "react-dom/server",
            "vitest-browser-react",
          ],
        },
        // The field's behavior depends on real focus, layout and the browser's
        // top layer, so its tests run in a real browser.
        test: {
          name: "browser",
          include: ["tests/*.test.tsx"],
          browser: {
            enabled: true,
            headless: true,
            // A visitor in Cairo, to test the guessed country.
            provider: playwright({ contextOptions: { timezoneId: "Africa/Cairo" } }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
