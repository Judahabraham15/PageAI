import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles/globals.css";
import { ThemeProvider, applyStoredThemeClass } from "@/components/theme/ThemeProvider";
import { router } from "@/router";

// Equivalent of the old blocking <script> in app/layout.tsx that set the
// theme class before first paint (no FOUC). There's no server-rendered HTML
// to inject it into here, so we just run it as the very first synchronous
// thing on the JS side, before React ever mounts.
applyStoredThemeClass();

const rootEl = document.getElementById("root")!;
createRoot(rootEl).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
