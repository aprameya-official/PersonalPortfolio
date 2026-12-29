import "./reliability.js";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/manrope/index.css";
import "./app/globals.css";
import "./app/glass.css";
import App from "./app/layout";

const root = document.getElementById("portfolio")!;
const path = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
const app = <App path={path} />;

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
