import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./theme.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "@pipecat-ai/voice-ui-kit";
import { APP_CONFIG } from "./config/app";
import App from "./App";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element #root not found");
}

createRoot(root).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey={APP_CONFIG.themeStorageKey}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ThemeProvider>
  </StrictMode>,
);
