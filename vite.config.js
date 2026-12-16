import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function scanPublicCertFiles(rootDir) {
  const certDir = path.join(rootDir, "public", "certificates");
  const found = [];
  if (!fs.existsSync(certDir)) return found;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = path
          .relative(path.join(rootDir, "public"), full)
          .split(path.sep)
          .join("/");
        found.push(`/${rel}`);
      }
    }
  };
  walk(certDir);
  return found;
}

function certFilesPlugin() {
  const virtualId = "virtual:cert-files";
  const resolvedId = `\0${virtualId}`;
  let rootDir = "";

  return {
    name: "cert-files-manifest",
    configResolved(config) {
      rootDir = config.root;
    },
    resolveId(id) {
      if (id === virtualId) return resolvedId;
    },
    load(id) {
      if (id === resolvedId) {
        return `export default ${JSON.stringify(scanPublicCertFiles(rootDir))};`;
      }
    },
  };
}

function variantPreloadPlugin() {
  return {
    name: "variant-modulepreload",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;

        const heroMap = {};
        const aboutMap = {};
        const workMap = {};
        for (const [fileName, chunk] of Object.entries(bundle)) {
          if (chunk.type !== "chunk") continue;
          if (chunk.name === "HeroGraph") heroMap["1"] = `/${fileName}`;
          else if (chunk.name === "HeroStack") heroMap["2"] = `/${fileName}`;
          else if (chunk.name === "HeroCentered") heroMap["3"] = `/${fileName}`;
          else if (chunk.name === "AboutTimeline") aboutMap["1"] = `/${fileName}`;
          else if (chunk.name === "AboutProfile") aboutMap["2"] = `/${fileName}`;
          else if (chunk.name === "WorkShowcase") workMap["1"] = `/${fileName}`;
          else if (chunk.name === "WorkSpotlight") workMap["2"] = `/${fileName}`;
          else if (chunk.name === "WorkCarousel") workMap["3"] = `/${fileName}`;
        }

        if (
          Object.keys(heroMap).length === 0 &&
          Object.keys(aboutMap).length === 0 &&
          Object.keys(workMap).length === 0
        ) {
          return html;
        }

        const preloadSnippet = `<script>(function(){var hm=${JSON.stringify(
          heroMap
        )};var am=${JSON.stringify(
          aboutMap
        )};var wm=${JSON.stringify(
          workMap
        )};var d=document.documentElement.dataset;function add(href){if(!href)return;var l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.appendChild(l);}add(hm[d.hero]);add(am[d.about]);add(wm[d.work]);})();</script>`;
        return html.replace("</head>", `${preloadSnippet}\n  </head>`);
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), variantPreloadPlugin(), certFilesPlugin()],
});
