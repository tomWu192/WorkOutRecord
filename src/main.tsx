import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope";
import "./style.css";
import App from "./App";
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js");
