import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@week3/shared/ui.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
