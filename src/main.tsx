import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Import minimal pour enregistrer le service worker
import { registerSW } from "virtual:pwa-register";

// Service worker : mise à jour auto en arrière-plan
registerSW({ immediate: true });

const rootElement = document.getElementById("root") as HTMLElement;
createRoot(rootElement).render(<App />);




  