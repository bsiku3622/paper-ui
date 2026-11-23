import { existsSync } from "node:fs";
import module from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const INVENTORY = pathToFileURL(`${root}packages/paper-ui/src/inventory.ts`).href;

// The site map imports the package barrel and extensionless siblings; Node reads neither, so the type-only parts load from source.
export const readSiteSources = () => module.registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "@studio-baeks/paper-ui") return { url: INVENTORY, shortCircuit: true };
    if (specifier.startsWith(".") && context.parentURL?.endsWith(".ts") && !/\.[a-z]+$/.test(specifier)) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    return next(specifier, context);
  },
});
