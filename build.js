import { execSync } from "child_process";
import { mkdirSync, rmSync } from "fs";
import { resolve } from "path";

const root = resolve(import.meta.dirname);

rmSync(resolve(root, "dist"), { recursive: true, force: true });
mkdirSync(resolve(root, "dist"), { recursive: true });

const variants = ["fat", "debug", "slim"];

for (const variant of variants) {
    console.log(`\n${"=".repeat(50)}`);
    console.log(`Building ${variant} variant (separate process)`);
    console.log(`${"=".repeat(50)}\n`);

    execSync(`node --input-type=module -e "
        import { buildVariant } from './vite-build.js';
        await buildVariant('${variant}');
    "`, {
        stdio: "inherit",
        cwd: root
    });
}

console.log("\nAll variants built successfully!");
console.log("  dist/mdwiki.html       (fat - all inlined)");
console.log("  dist/mdwiki-debug.html (debug - all inlined, unminified)");
console.log("  dist/mdwiki-slim.html  (slim - CDN references)");
