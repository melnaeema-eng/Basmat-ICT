import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";
import { LanguageProvider, LanguageSwitch } from "./contexts/LanguageContext";
import NetworkBackground from "./components/NetworkBackground.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LanguageProvider>
      <NetworkBackground />
      <App />
      <LanguageSwitch floating />
    </LanguageProvider>
  </StrictMode>
);