import katex from 'katex';

import { theme } from '../../theme';
import { KATEX_CSS } from './katexCss.generated';

/** KaTeX CSS sets `.katex { font-size: 1.21em }`; divide so sizes match the native renderer. */
const KATEX_SCALE = 1.21;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** One wording line: its text escaped, **bold** kept, each `$…$` drawn inline by KaTeX. */
function wordingLine(line: string): string {
  return line
    .split(/(\$[^$]+\$)/)
    .map(part => {
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        return katex.renderToString(part.slice(1, -1), {
          displayMode: false,
          throwOnError: false,
          output: 'html',
          strict: 'ignore',
          trust: false,
        });
      }
      return escapeHtml(part).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    })
    .join('');
}

/**
 * A bac paper's wording (C4): French paragraphs, left to right, each `$…$`
 * drawn inline by KaTeX, an indented line kept indented (a sub-question), a
 * blank line a gap. One page for the whole exercise; it posts its height.
 */
export function renderWordingDocument(
  lines: readonly string[],
  opts: { fontSize: number; color: string },
): string {
  const body = lines
    .map(l =>
      l.trim() === ''
        ? '<div class="gap"></div>'
        : `<p class="${/^\s{2,}/.test(l) ? 'in' : ''}">${wordingLine(l.trim())}</p>`,
    )
    .join('');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${KATEX_CSS}
html,body{margin:0;padding:0;background:transparent;overflow:hidden}
#m{direction:ltr;text-align:left;font-family:-apple-system,Roboto,sans-serif;font-size:${opts.fontSize}px;line-height:${theme.katex.wordingLineHeight};color:${opts.color};padding:${theme.katex.paddingY}px 0}
#m p{margin:0}
#m p.in{padding-left:${theme.katex.wordingIndentEm}em}
#m .gap{height:${theme.katex.wordingGapEm}em}
#m .katex{font-size:${(1 / KATEX_SCALE).toFixed(3)}em}
</style></head><body><div id="m">${body}</div>
<script>
(function(){
  function send(){
    var h=Math.ceil(document.getElementById('m').getBoundingClientRect().height);
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'ready',height:h}));
  }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(send);
  window.addEventListener('resize',send);
})();
</script></body></html>`;
}

/**
 * Renders LaTeX to KaTeX HTML in the app's JS runtime (no KaTeX JS inside the
 * WebView), then wraps it in a self-contained page. The page posts its height
 * once fonts are ready so the WebView can size itself.
 */
export function renderKatexDocument(
  latex: string,
  opts: { fontSize: number; color: string },
): string {
  const body = katex.renderToString(latex, {
    displayMode: true,
    throwOnError: true,
    output: 'html',
    strict: 'error',
    trust: false,
  });
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${KATEX_CSS}
html,body{margin:0;padding:0;background:transparent;overflow:hidden}
#m{direction:ltr;font-size:${(opts.fontSize / KATEX_SCALE).toFixed(
    2,
  )}px;color:${opts.color};padding:${theme.katex.paddingY}px 0}
.katex-display{margin:0}
</style></head><body><div id="m">${body}</div>
<script>
(function(){
  function send(){
    var h=Math.ceil(document.getElementById('m').getBoundingClientRect().height);
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'ready',height:h}));
  }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(send);
})();
</script></body></html>`;
}
