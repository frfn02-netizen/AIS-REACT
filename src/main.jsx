import "./style.css";
import { createRoot } from "react-dom/client";
import { LanguageProvider } from "./language.jsx";
import { App } from "./App.jsx";

/* No <StrictMode>: it mounts effects twice in development, which would
   start the animation modules twice. They are started once, on purpose. */
createRoot(document.getElementById("app")).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
);
