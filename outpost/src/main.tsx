import { createRoot } from "react-dom/client";
import "../../dist/tokens.css";
import "../../.storybook/fonts.css";
import "./outpost.css";
import { App } from "./App";
import { StoreProvider } from "./store";

createRoot(document.getElementById("root")!).render(<StoreProvider><App /></StoreProvider>);
