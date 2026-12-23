import { createRoot } from "react-dom/client";
import "../../dist/tokens.css";
import "../../.storybook/fonts.css";
import "./outpost.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<App />);
