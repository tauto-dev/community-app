import type { Preview } from "@storybook/react";

// The same stylesheets src/app/layout.tsx loads, in the same order. Stories
// wrap themselves in MantineProvider where they need specific theme options,
// so there is no global decorator here.
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";
import "../src/styles/tailwind.css";
import generateRootCss from "../src/lib/theme/generateRootCss";

// The design tokens (--color-brand-*, --bg-surface, --border-default, …) are
// generated at runtime and injected by src/app/layout.tsx. Without them every
// `var(--…)` resolves to nothing, so borders, rails and surface backgrounds are
// invisible in Storybook while looking correct in the app.
if (typeof document !== "undefined" && !document.getElementById("tauto-colors")) {
  const style = document.createElement("style");
  style.id = "tauto-colors";
  style.textContent = generateRootCss();
  document.head.appendChild(style);
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    nextjs: {
      appDirectory: true,
    },
    layout: "centered",
  },
};

export default preview;
