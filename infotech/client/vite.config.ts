import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Build self-contained single-file acticos.html with full interactive functionality
          const assetsDir = path.resolve(distDir, 'assets');
          if (fs.existsSync(assetsDir)) {
            const assetFiles = fs.readdirSync(assetsDir);
            const cssFile = assetFiles.find((f) => f.endsWith('.css'));
            const jsFile = assetFiles.find((f) => f.endsWith('.js'));
            if (cssFile && jsFile) {
              const rawCss = fs
                .readFileSync(path.join(assetsDir, cssFile), 'utf8')
                .split('</style')
                .join('<\\/style');
              const rawJs = fs
                .readFileSync(path.join(assetsDir, jsFile), 'utf8')
                .split('</script')
                .join('<\\/script')
                .split('/src/assets/images/')
                .join('./src/assets/images/');

              const standaloneHtml = [
                '<!doctype html>',
                '<html lang="en" class="scroll-smooth">',
                '  <head>',
                '    <meta charset="UTF-8" />',
                '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
                '    <title>Acticos Infotech LLP â€” Technology, Creativity &amp; Digital Growth</title>',
                '    <meta name="description" content="Acticos Infotech LLP brings together software engineering, creative direction, AI-powered communication, and digital growth into one connected partner." />',
                '    <meta property="og:title" content="Acticos Infotech LLP â€” Technology, Creativity &amp; Digital Growth" />',
                '    <meta property="og:description" content="Acticos Infotech LLP brings together software engineering, creative direction, AI-powered communication, and digital growth into one connected partner." />',
                '    <meta property="og:type" content="website" />',
                '    <meta name="twitter:card" content="summary_large_image" />',
                '    <meta name="theme-color" content="#151818" />',
                '    <link rel="preconnect" href="https://fonts.googleapis.com" />',
                '    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
                '    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,500;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />',
                '    <style>',
                rawCss,
                '    </style>',
                '  </head>',
                '  <body class="bg-[#151818] text-[#0B0F17] antialiased selection:bg-[#B9EF82] selection:text-[#151818]">',
                '    <div id="root"></div>',
                '    <script>',
                rawJs,
                '    </script>',
                '  </body>',
                '</html>',
              ].join('\n');

              fs.writeFileSync(path.join(distDir, 'acticos.html'), standaloneHtml, 'utf8');
              fs.writeFileSync(path.resolve(__dirname, 'acticos.html'), standaloneHtml, 'utf8');
              const publicDir = path.resolve(__dirname, 'public');
              if (fs.existsSync(publicDir)) {
                fs.writeFileSync(path.join(publicDir, 'acticos.html'), standaloneHtml, 'utf8');
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: 'http://localhost:8080',
          changeOrigin: true,
        },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâ€”file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR === 'true' ? false : { overlay: false },
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

