import { defineConfig } from "vite";
import { resolve } from "path";
import { build } from "vite";

const ownJsFiles = [
    "js/marked.js",
    "js/init.js",
    "js/logging.js",
    "js/stage.js",
    "js/main.js",
    "js/util.js",
    "js/modules.js",
    "js/basic_skeleton.js",
    "js/bootstrap.js",
    "js/gimmicker.js",
    "js/gimmicks/alerts.js",
    "js/gimmicks/carousel.js",
    "js/gimmicks/gist.js",
    "js/gimmicks/iframe.js",
    "js/gimmicks/math.js",
    "js/gimmicks/prism.js",
    "js/gimmicks/themechooser.js",
    "js/gimmicks/youtube_embed.js",
    "js/gimmicks/chart.js",
    "js/gimmicks/yuml.js"
];

const internalCssFiles = [];
const internalJsFiles = [];

const externalJsFiles = [
  "extlib/js/dompurify-3.2.4.min.js",
  "extlib/js/bootstrap-5.3.3.bundle.min.js",
  "extlib/js/prism.1.4.1.min.js"
];
const externalCssFiles = [
    "extlib/css/bootstrap-5.3.3.min.css",
    "extlib/css/prism.1.4.1.default.min.css"
];

const externalJsRefs = [
  "cdn.jsdelivr.net/npm/dompurify@3.2.4/dist/purify.min.js",
  "cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js",
  "cdn.jsdelivr.net/npm/prismjs@1.29.0/prism.min.js"
];
const externalCssRefs = [
    "cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css",
    "cdn.jsdelivr.net/npm/prismjs@1.29.0/themes/prism.min.css"
];

const projectRoot = resolve(import.meta.dirname);

function iifeConcatPlugin(variant) {
    const virtualEntryId = "virtual:mdwiki-entry";
    const resolvedVirtualEntryId = "\0" + virtualEntryId;

    return {
        name: "iife-concat",
        resolveId(id) {
            if (id === virtualEntryId || id === "/" + virtualEntryId) return resolvedVirtualEntryId;
        },
        async load(id) {
            if (id !== resolvedVirtualEntryId) return null;

            const fs = await import("fs");
            const path = await import("path");

            const parts = [];
            for (const file of ownJsFiles) {
                const filePath = path.resolve(projectRoot, file);
                let content = fs.readFileSync(filePath, "utf-8");
                // Strip export keywords for IIFE concatenation
                content = content.replace(/^export\s+(function|const|let|var)\s+/gm, '$1 ');
                parts.push(`// --- ${file} ---\n${content}`);
            }

            if (variant === "debug") {
                parts.push(
                    `\n// --- debug config ---\n$.md.logThreshold = $.md.loglevel.DEBUG;`
                );
            }

            return parts.join("\n\n");
        }
    };
}

function inlineAssetsPlugin(variant) {
    return {
        name: "inline-assets",
        transformIndexHtml: {
            order: "head",
            handler: async (html) => {
                const fs = await import("fs");
                const path = await import("path");
                let injections = "";

                if (variant === "fat" || variant === "debug") {
                    for (const file of externalCssFiles) {
                        const filePath = path.resolve(projectRoot, file);
                        const content = fs.readFileSync(filePath, "utf-8");
                        injections += `<!-- START ${file} -->\n<style id="style:${file}">${content}</style>\n<!-- END ${file} -->\n`;
                    }
                    for (const file of externalJsFiles) {
                        const filePath = path.resolve(projectRoot, file);
                        const content = fs.readFileSync(filePath, "utf-8");
                        injections += `<!-- START ${file} -->\n<script type="text/javascript">${content}</script>\n<!-- END ${file} -->\n`;
                    }
                } else if (variant === "slim") {
                    for (const ref of externalCssRefs) {
                        injections += `<link rel="stylesheet" href="//${ref}" type="text/css">\n`;
                    }
                    for (const ref of externalJsRefs) {
                        injections += `<script type="text/javascript" src="//${ref}"></script>\n`;
                    }
                }

                for (const file of internalCssFiles) {
                    const filePath = path.resolve(projectRoot, file);
                    const content = fs.readFileSync(filePath, "utf-8");
                    injections += `<!-- START ${file} -->\n<style id="style:${file}">${content}</style>\n<!-- END ${file} -->\n`;
                }
                for (const file of internalJsFiles) {
                    const filePath = path.resolve(projectRoot, file);
                    const content = fs.readFileSync(filePath, "utf-8");
                    injections += `<!-- START ${file} -->\n<script type="text/javascript">${content}</script>\n<!-- END ${file} -->\n`;
                }

                return html.replace("</head>", injections + "</head>");
            }
        }
    };
}

async function buildVariant(variant) {
    const fs = await import("fs");
    const path = await import("path");

    const isDebug = variant === "debug";
    const outputFile =
        variant === "fat"
            ? "mdwiki.html"
            : variant === "debug"
              ? "mdwiki-debug.html"
              : "mdwiki-slim.html";
    const dest = path.resolve(projectRoot, "dist", outputFile);

    const plugins = [
        iifeConcatPlugin(variant),
        inlineAssetsPlugin(variant)
    ];

    const { viteSingleFile } = await import("vite-plugin-singlefile");
    plugins.push(
        viteSingleFile({
            useRecommendedBuildConfig: false,
            removeViteModuleLoader: true
        })
    );

    const config = defineConfig({
        plugins,
        build: {
            outDir: resolve(projectRoot, "dist"),
            emptyOutDir: false,
            minify: !isDebug,
            sourcemap: false,
            rollupOptions: {
                input: resolve(projectRoot, "index.html"),
                output: {
                    entryFileNames: "assets/mdwiki.js"
                }
            },
            codeSplitting: false,
            cssCodeSplit: false,
            assetsInlineLimit: 10240
        },
        logLevel: "info"
    });

    console.log(`\n=== Building ${variant} variant ===\n`);
    await build(config);

    const src = path.resolve(projectRoot, "dist/index.html");
    if (fs.existsSync(src) && src !== dest) {
        fs.renameSync(src, dest);
    }

    const assetsDir = path.resolve(projectRoot, "dist/assets");
    if (fs.existsSync(assetsDir)) {
        fs.rmSync(assetsDir, { recursive: true, force: true });
    }

    console.log(`\n=== ${variant} variant complete ===\n`);
}

export { buildVariant };
