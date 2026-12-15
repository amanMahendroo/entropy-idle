import "@fontsource/exo-2/100.css"; // Ultra-thin
import "@fontsource/exo-2/200.css"; // Extra-light
import "@fontsource/exo-2/400.css"; // Regular for body text
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error("Could not find the root element.");
}

createRoot(rootElement).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
