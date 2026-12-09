import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import katex from 'katex';
import { renderOfflineIconSvg } from '../data/icons';

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
  breaks: true,
  highlight(str: string, lang: string): string {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="poster-code-block"><code class="hljs language-${lang}">${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
      } catch {
        // fallback below
      }
    }
    return `<pre class="poster-code-block"><code class="hljs">${md.utils.escapeHtml(str)}</code></pre>`;
  },
});

/**
 * Split full Markdown into multiple poster pages using standalone `---` horizontal rules.
 */
export function splitMarkdownPages(markdown: string): string[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const rawPages = normalized
    .split(/\n[ \t]*---+[ \t]*\n/g)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  return rawPages.length > 0 ? rawPages : [''];
}

/**
 * Render Markdown with offline extensions:
 * - ==highlighted text==
 * - :icon[lucide:sparkles]: inline offline SVG icons
 * - $$ block math $$ and $ inline math $ via offline KaTeX
 * - Syntax highlighted code blocks via offline Highlight.js
 */
export function renderPosterMarkdown(source: string): string {
  const mathPlaceholders: string[] = [];

  // 1. Protect display math $$...$$
  let processed = source.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const idx = mathPlaceholders.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: true,
        throwOnError: false,
      });
      mathPlaceholders.push(`<div class="poster-math-block">${rendered}</div>`);
    } catch {
      mathPlaceholders.push(`<pre>${expr}</pre>`);
    }
    return `@@MATH_BLOCK_${idx}@@`;
  });

  // 2. Protect inline math $...$
  processed = processed.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (_, prefix: string, expr: string) => {
    const idx = mathPlaceholders.length;
    try {
      const rendered = katex.renderToString(expr.trim(), {
        displayMode: false,
        throwOnError: false,
      });
      mathPlaceholders.push(`<span class="poster-math-inline">${rendered}</span>`);
    } catch {
      mathPlaceholders.push(`<code>${expr}</code>`);
    }
    return `${prefix}@@MATH_INLINE_${idx}@@`;
  });

  // 3. Protect inline icons :icon[pack:name]:
  const iconPlaceholders: string[] = [];
  processed = processed.replace(/:icon\[([a-z0-9-]+:[a-z0-9-]+)\]:/gi, (_, iconId: string) => {
    const idx = iconPlaceholders.length;
    iconPlaceholders.push(renderOfflineIconSvg(iconId.toLowerCase(), 20));
    return `@@ICON_${idx}@@`;
  });

  // 4. Protect ==highlight== syntax
  const highlightPlaceholders: string[] = [];
  processed = processed.replace(/==([^=\n]+)==/g, (_, text: string) => {
    const idx = highlightPlaceholders.length;
    highlightPlaceholders.push(text);
    return `@@HL_${idx}@@`;
  });

  // 5. Render standard Markdown
  let html: string = md.render(processed);

  // 6. Restore highlights
  html = html.replace(/@@HL_(\d+)@@/g, (_: string, idxStr: string) => {
    const txt = highlightPlaceholders[Number(idxStr)] ?? '';
    return `<mark class="poster-highlight">${md.utils.escapeHtml(txt)}</mark>`;
  });

  // 7. Restore offline icons
  html = html.replace(/@@ICON_(\d+)@@/g, (_: string, idxStr: string) => {
    return iconPlaceholders[Number(idxStr)] ?? '';
  });

  // 8. Restore math blocks & inline math
  html = html.replace(/<p>@@MATH_BLOCK_(\d+)@@<\/p>/g, (_: string, idxStr: string) => {
    return mathPlaceholders[Number(idxStr)] ?? '';
  });
  html = html.replace(/@@MATH_BLOCK_(\d+)@@/g, (_: string, idxStr: string) => {
    return mathPlaceholders[Number(idxStr)] ?? '';
  });
  html = html.replace(/@@MATH_INLINE_(\d+)@@/g, (_: string, idxStr: string) => {
    return mathPlaceholders[Number(idxStr)] ?? '';
  });

  return html;
}

export interface InfographicSection {
  title: string;
  iconName: string | null;
  bodyHtml: string;
}

export interface ParsedInfographic {
  headerHtml: string;
  sections: InfographicSection[];
}

/**
 * Parse a Markdown page into an Infographic-style structured layout:
 * Leading H1 + intro paragraph as Hero Header, each `## ` heading becomes a numbered visual card!
 */
export function parseInfographicStructure(source: string): ParsedInfographic {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const introLines: string[] = [];
  const rawSections: { rawTitle: string; lines: string[] }[] = [];
  let currentSection: { rawTitle: string; lines: string[] } | null = null;
  let inCodeFence = false;

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
    }
    if (!inCodeFence && /^##\s+/.test(line)) {
      currentSection = {
        rawTitle: line.replace(/^##\s+/, '').trim(),
        lines: [],
      };
      rawSections.push(currentSection);
    } else if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }

  const sections: InfographicSection[] = rawSections.map((sec) => {
    let iconName: string | null = null;
    const cleanTitle = sec.rawTitle
      .replace(/:icon\[([a-z0-9-]+:[a-z0-9-]+)\]:/gi, (_, id: string) => {
        if (!iconName) iconName = id.toLowerCase();
        return '';
      })
      .trim();

    return {
      title: cleanTitle || sec.rawTitle,
      iconName,
      bodyHtml: renderPosterMarkdown(sec.lines.join('\n').trim()),
    };
  });

  return {
    headerHtml: renderPosterMarkdown(introLines.join('\n').trim()),
    sections,
  };
}
