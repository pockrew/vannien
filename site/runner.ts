// Web Worker that runs playground code, so an endless loop can be stopped and every run starts fresh.
import { MODULES, runCode } from "./run.ts";

// Exports also work without an import line.
for (const module of Object.values(MODULES)) Object.assign(globalThis, module);

addEventListener("message", (event: MessageEvent<string>) => {
  void runCode(event.data).then((result) => postMessage(result));
});
postMessage("ready");
