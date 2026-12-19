import fs from 'node:fs';
import path from 'node:path';

const VIRTUAL_MODULE_ID = 'virtual:portfolio-assets';
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID;

/**
 * Recursively collects all public asset paths under `public/assets`
 * so the app can render authentic images when present without issuing
 * 404 requests for optional portrait/certificate/project files.
 */
function scanAssets(publicAssetsDir, baseDir = publicAssetsDir) {
  if (!fs.existsSync(publicAssetsDir)) return [];
  const results = [];
  const entries = fs.readdirSync(publicAssetsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(publicAssetsDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanAssets(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relative = path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push(`/assets/${relative}`);
    }
  }
  return results.sort();
}

export function portfolioAssetsPlugin() {
  let publicAssetsDir = '';

  return {
    name: 'vite-plugin-portfolio-assets',
    configResolved(config) {
      publicAssetsDir = path.resolve(config.root, config.publicDir || 'public', 'assets');
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) return RESOLVED_VIRTUAL_MODULE_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const files = scanAssets(publicAssetsDir);
        return `export const AVAILABLE_ASSETS = new Set(${JSON.stringify(files)});\n`;
      }
      return null;
    },
    configureServer(server) {
      if (publicAssetsDir && fs.existsSync(publicAssetsDir)) {
        server.watcher.add(publicAssetsDir);
      }
      const reloadVirtualModule = (changedPath) => {
        if (!publicAssetsDir || !path.resolve(changedPath).startsWith(publicAssetsDir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reloadVirtualModule);
      server.watcher.on('unlink', reloadVirtualModule);
    },
  };
}
