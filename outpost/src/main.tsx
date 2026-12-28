import { createRoot } from "react-dom/client";
import "../../dist/tokens.css";
import "../../.storybook/fonts.css";
import "./outpost.css";
import { App } from "./App";
import { StoreProvider } from "./store";
import { isDemo, startDemo } from "./demo";

if (isDemo) startDemo();

createRoot(document.getElementById("root")!).render(<StoreProvider><App /></StoreProvider>);
