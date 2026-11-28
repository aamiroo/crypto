import { registerHooks } from "node:module";
import { resolve } from "./alias-loader.mjs";

// Lets `node --test` resolve the frontend's "@/" path alias (see tsconfig).
// Node 26 deprecated module.register(); synchronous hooks run on the same thread.
registerHooks({ resolve });
