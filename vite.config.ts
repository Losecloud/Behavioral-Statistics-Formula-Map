import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// 将打包产物（JS/CSS）内联进 index.html，并转为可直接双击打开的经典脚本（非 module），
// 从而在 file:// 离线环境下也能完整运行交互逻辑。
function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 部分环境（如鸿蒙浏览器）用 file:// 打开时可能拒绝加载同目录的外链脚本，
// 导致画布数据为空、只剩网格背景。这里把数据脚本直接内联进单文件 HTML。
function inlineDataScript(fileName: string) {
  const file = path.resolve(__dirname, 'data', fileName);
  if (!fs.existsSync(file)) return '';
  const code = fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script');
  return `<script>${code}</script>\n`;
}

function inlineSingleFile(): Plugin {
  return {
    name: 'inline-single-file',
    enforce: 'post',
    apply: 'build',
    generateBundle(_options, bundle) {
      const htmlKey = Object.keys(bundle).find((key) => key.endsWith('.html'));
      if (!htmlKey) return;

      const htmlAsset = bundle[htmlKey] as { source: string | Uint8Array };
      let html = String(htmlAsset.source);

      let appCode = '';
      let cssCode = '';

      for (const [key, item] of Object.entries(bundle)) {
        if (key === htmlKey) continue;
        if (item.type === 'chunk') {
          appCode += item.code;
          const re = new RegExp(
            '<script[^>]*src="[^"]*' + escapeRegExp(item.fileName) + '"[^>]*></script>',
            'g'
          );
          html = html.replace(re, '');
          delete bundle[key];
        } else if (key.endsWith('.css')) {
          cssCode += String(item.source);
          const re = new RegExp(
            '<link[^>]*href="[^"]*' + escapeRegExp(item.fileName) + '"[^>]*>',
            'g'
          );
          html = html.replace(re, '');
          delete bundle[key];
        }
        // 其余资源（如 KaTeX 字体）已由 assetsInlineLimit 内联为 data URI，无需处理
      }

      // 内联样式（可留在 head）
      if (cssCode) {
        html = html.replace('</head>', () => `<style>${cssCode}</style>\n</head>`);
      }

      // 应用脚本改为经典脚本并移到 </body> 之前，
      // 保证在 #root 与整段 DOM 就绪后执行（file:// 离线也能正常挂载）。
      // 必须使用函数式替换：代码中可能包含 $& 等替换模式，字符串式替换会被错误展开。
      const scriptTags = `${inlineDataScript('statsMapData.js')}<script>${appCode}</script>\n`;
      html = html.replace('</body>', () => `${scriptTags}</body>`);

      htmlAsset.source = html;
    },
    // 构建完成后，把单文件产物同步到项目根目录 index.html（双击即可查看）
    writeBundle() {
      const built = path.resolve(__dirname, 'dist/index.entry.html');
      const deliverable = path.resolve(__dirname, 'index.html');
      if (fs.existsSync(built)) {
        fs.copyFileSync(built, deliverable);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), inlineSingleFile()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      cssCodeSplit: false,
      modulePreload: false,
      assetsInlineLimit: 100000000,
      target: 'es2018',
      rollupOptions: {
        input: path.resolve(__dirname, 'index.entry.html'),
        output: {
          format: 'iife' as const,
          inlineDynamicImports: true,
          entryFileNames: 'assets/app.js',
          assetFileNames: 'assets/[name][extname]',
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
