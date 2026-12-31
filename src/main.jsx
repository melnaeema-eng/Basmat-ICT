import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import "./index.css";
import NetworkBackground from "./components/NetworkBackground.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <NetworkBackground />
    <App />
  </StrictMode>
);