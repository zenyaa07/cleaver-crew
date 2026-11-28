import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Inline all emitted CSS into the JS bundle as a self-installing <style> tag.
 * Crew serves only index.js, so CSS must travel with it.
 * Styles stay in styles.css — this plugin wires them in at build time only.
 */
function inlineCss(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    // closeBundle runs after Vite has written all files to disk.
    // We read the CSS file, prepend an injector to index.js, then delete the CSS.
    async closeBundle() {
      const { readFileSync, writeFileSync, unlinkSync, existsSync } = await import('fs');
      const { resolve } = await import('path');

      const distDir = resolve(__dirname, 'dist');
      const cssPath = resolve(distDir, 'index.css');
      const jsPath  = resolve(distDir, 'index.js');

      if (!existsSync(cssPath) || !existsSync(jsPath)) return;

      const css = readFileSync(cssPath, 'utf8');
      const escaped = css.replace(/\\/g, '\\\\').replace(/`/g, '\\`');

      const injector = [
        '(function(){',
        '  if(typeof document==="undefined")return;',
        '  var id="__fair-split-styles__";',
        '  if(document.getElementById(id))return;',
        '  var s=document.createElement("style");',
        '  s.id=id;',
        `  s.textContent=\`${escaped}\`;`,
        '  document.head.appendChild(s);',
        '})();',
      ].join('');

      const js = readFileSync(jsPath, 'utf8');
      writeFileSync(jsPath, injector + '\n' + js, 'utf8');
      unlinkSync(cssPath);
    },
  };
}

export default defineConfig({
  plugins: [react(), inlineCss()],
  build: {
    lib: {
      entry: 'src/App.tsx',
      formats: ['es'],
      fileName: 'index',
    },
    outDir: 'dist',
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'lucide-react',
        /^@kirocrew\/app-sdk/,
      ],
    },
  },
});
