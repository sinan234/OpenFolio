import { parseDocument, visualLayout, type PortfolioDocument } from '@openfolio/schema';
import { getTheme, themeVars, designPresetCss, designCompositionCss } from '@openfolio/themes';
import { visualCss, escapeHtml, renderBlockHtml, portfolioCss, portfolioMediaCss, portfolioTextCss, portfolioCompositionCss, portfolioCompositionArtCss, portfolioCompositionInteractionCss, blockVisualCss, caseStudyCss, portfolioLayoutCss, portfolioTypographyCss, safeUrl } from '@openfolio/blocks';
import { typographyVars } from '@openfolio/typography';
import { motionRuntime } from '@openfolio/motion-fx';
import { reactSource } from './reactTemplate';

function cssFor(doc: PortfolioDocument): string {
  const source = getTheme(doc.theme);
  const theme = {light:{...source.light,...doc.palette?.light},dark:{...source.dark,...doc.palette?.dark}};
  const base = theme[doc.colorMode === 'dark' ? 'dark' : 'light'];
  const vars = { ...themeVars(base), ...typographyVars(doc, base.display, base.body) };
  const varCss = (tokens: ReturnType<typeof themeVars>) => Object.entries(tokens).map(([key, value]) => `${key}:${value}`).join(';');
  const responsive = doc.blocks.map(block => {
    const selector = `.pf-block[data-block-id="${block.id}"]`;
    const css = (breakpoint: 'desktop' | 'tablet' | 'mobile') => { const layout = visualLayout(block, breakpoint); return `${selector}{--pf-space:${100 + layout.padding}px;--pf-gap:${layout.gap}px;--pf-columns:${layout.columns};--pf-bento-span:${layout.bentoSpan};--pf-align:${layout.align};--pf-justify:${layout.justify}}`; };
    return `${css('desktop')}@media(max-width:900px){${css('tablet')}}@media(max-width:700px){${css('mobile')}}${block.responsive.hiddenOn.includes('desktop') ? `@media(min-width:901px){${selector}{display:none}}` : ''}${block.responsive.hiddenOn.includes('tablet') ? `@media(min-width:701px) and (max-width:900px){${selector}{display:none}}` : ''}${block.responsive.hiddenOn.includes('mobile') ? `@media(max-width:700px){${selector}{display:none}}` : ''}`;
  }).join('');
  const systemDark = doc.colorMode === 'system' ? `@media(prefers-color-scheme:dark){:root{${varCss({ ...themeVars(theme.dark), ...typographyVars(doc, theme.dark.display, theme.dark.body) })}}}` : '';
  return `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');:root{${varCss(vars)}}${systemDark}html{scroll-behavior:smooth}body{margin:0}${portfolioCss}${portfolioMediaCss}${portfolioTextCss}${portfolioCompositionCss}${portfolioCompositionArtCss}${portfolioCompositionInteractionCss}${blockVisualCss}${portfolioLayoutCss}${portfolioTypographyCss}${designPresetCss}${designCompositionCss}${caseStudyCss}.pf-case-panel>img{display:block;width:100%;max-height:320px;object-fit:cover;border-radius:var(--pf-radius);margin-bottom:22px}${responsive}${visualCss(doc)}`;
}
function caseDialogs(block: PortfolioDocument['blocks'][number], resolveAsset: (id: string) => string | undefined): string {
  if (block.type !== 'projects' || !Array.isArray(block.content.items)) return '';
  return (block.content.items as unknown[]).filter(value => value && typeof value === 'object').map((value, index) => {
    const item = value as Record<string, unknown>;
    const image = typeof item.imageId === 'string' ? resolveAsset(item.imageId) : undefined;
    return `<dialog class="pf-case-dialog" data-case-index="${index}" aria-label="${escapeHtml(item.title)} case study"><button class="pf-case-close" type="button" aria-label="Close case study">×</button>${image ? `<img class="pf-case-image" src="${escapeHtml(image)}" alt="${escapeHtml(item.imageAlt)}" loading="lazy">` : ''}<span class="pf-eyebrow">CASE STUDY</span><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.description)}</p>${(['problem', 'approach', 'tradeoffs', 'outcome'] as const).map(key => item[key] ? `<h3>${key}</h3><p>${escapeHtml(item[key])}</p>` : '').join('')}<p style="margin-top:24px">${item.url ? `<a href="${safeUrl(item.url)}" target="_blank" rel="noopener noreferrer">Live project ↗</a>` : ''}${item.repository ? `<a href="${safeUrl(item.repository)}" target="_blank" rel="noopener noreferrer">Repository ↗</a>` : ''}</p></dialog>`;
  }).join('');
}
type AssetResolver = (id: string) => string | undefined;
const extension = (mime: string) => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' })[mime as 'image/jpeg'] ?? 'bin';
const assetFile = (id: string, mime: string) => `assets/${id}.${extension(mime)}`;
function assertMedia(doc: PortfolioDocument): void {
  const check = (id: unknown, alt: unknown, decorative: boolean, label: string) => {
    if (!id) return;
    if (typeof id !== 'string' || !doc.assets[id]) throw new Error(`Image for ${label} is missing from the media library.`);
    if (!decorative && !String(alt ?? '').trim()) throw new Error(`Add an image description or mark ${label} decorative before exporting.`);
  };
  for (const block of doc.blocks) {
    check(block.media.assetId, block.media.alt, block.media.decorative, block.name);
    if (block.type === 'projects' || block.type === 'gallery' || block.type === 'composition') for (const [index, item] of (Array.isArray(block.content.items) ? block.content.items : []).entries()) {
      if (typeof item !== 'object' || item === null) continue;
      const entry = item as Record<string, unknown>;
      check(block.type === 'projects' ? entry.imageId : entry.assetId, block.type === 'projects' ? entry.imageAlt : entry.alt, block.type !== 'projects' && Boolean(entry.decorative), `${block.name} item ${index + 1}`);
    }
  }
}
function contentFor(doc: PortfolioDocument, resolveAsset: AssetResolver): string {
  const visible = doc.blocks.filter(b => b.visible);
  const seen = new Set<string>();
  const blocks = visible.map(block => {
    const anchor = block.type === 'composition' && typeof block.content.anchor === 'string' ? block.content.anchor : block.type;
    const sectionId = seen.has(anchor) ? `${anchor}-${block.id}` : anchor;
    seen.add(anchor);
    const style = [`--pf-duration:${block.motion.duration}ms`, `--pf-delay:${block.motion.delay}ms`, block.style.accent ? `--pf-accent:${block.style.accent}` : '', block.style.radius !== undefined ? `--pf-radius:${block.style.radius}px` : ''].filter(Boolean).join(';');
    return `<section id="${escapeHtml(sectionId)}" class="pf-block pf-${escapeHtml(block.type)} ${block.motion.preset === 'none' ? '' : `pf-motion pf-${block.motion.preset}`}" data-block-id="${escapeHtml(block.id)}" data-trigger="${block.motion.trigger}" data-once="${block.motion.once}" data-hover="${block.motion.hover}" data-surface="${block.style.surface}" data-effect="${block.style.effect}" style="${escapeHtml(style)}"><div class="pf-wrap">${renderBlockHtml(block, resolveAsset)}${caseDialogs(block, resolveAsset)}</div></section>`;
  }).join('');
  const nav = ([['projects', 'WORK'], ['timeline', 'ABOUT'], ['contact', "LET'S TALK ↗"]] as const).filter(([type]) => visible.some(block => block.type === type || (block.type === 'composition' && block.content.anchor === type))).map(([type, label]) => `<a href="#${type}">${label}</a>`).join('');
  return `<div class="pf-site" data-design="${doc.designPreset}"><header class="pf-wrap pf-nav"><a class="pf-brand" href="#top">${escapeHtml(doc.title.split('—')[0].trim())}<span>.</span></a><nav class="pf-nav-links" aria-label="Main navigation">${nav}</nav></header><main id="top">${blocks}</main></div>`;
}
export function exportStaticFiles(input: PortfolioDocument, resolveAsset?: AssetResolver): Record<string, string> {
  const doc = parseDocument(input);
  assertMedia(doc);
  const resolver = resolveAsset ?? (id => { const asset = doc.assets[id]; return asset ? assetFile(id, asset.mime) : undefined; });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${escapeHtml(doc.description)}"><meta property="og:title" content="${escapeHtml(doc.title)}"><meta property="og:description" content="${escapeHtml(doc.description)}"><title>${escapeHtml(doc.title)}</title><link rel="stylesheet" href="styles.css"></head><body>${contentFor(doc, resolver)}<script src="script.js" defer></script></body></html>`;
  return { 'index.html': html, 'styles.css': cssFor(doc), 'script.js': motionRuntime };
}
export function exportSingleHtml(input: PortfolioDocument, resolveAsset?: AssetResolver): string { if (Object.keys(input.assets ?? {}).length && !resolveAsset) throw new Error('Single HTML export needs embedded image data.'); const files = exportStaticFiles(input, resolveAsset); return files['index.html'].replace('<link rel="stylesheet" href="styles.css">', `<style>${files['styles.css']}</style>`).replace('<script src="script.js" defer></script>', `<script>${files['script.js']}</script>`); }
export async function exportZip(input: PortfolioDocument, images: Record<string, Blob> = {}): Promise<Blob> { const doc = parseDocument(input); const { default: JSZip } = await import('jszip'); const zip = new JSZip(); for (const [name, value] of Object.entries(exportStaticFiles(doc))) zip.file(name, value, { date: new Date('2000-01-01T00:00:00.000Z') }); for (const asset of Object.values(doc.assets)) { if (!images[asset.id]) throw new Error(`Image ${asset.name} is unavailable.`); zip.file(assetFile(asset.id, asset.mime), new Uint8Array(await images[asset.id].arrayBuffer())); } return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }); }
export function exportReactFiles(input: PortfolioDocument): Record<string, string> {
  const doc = parseDocument(input);
  assertMedia(doc);
  const css = cssFor(doc) + `.pf-case-overlay{position:fixed;inset:0;background:#07110cba;display:grid;place-items:center;z-index:50;padding:18px}.pf-case-panel{width:min(640px,100%);max-height:82vh;overflow:auto;border:1px solid var(--pf-border);border-radius:var(--pf-radius);background:var(--pf-surface);color:var(--pf-fg);padding:30px;box-shadow:0 24px 80px #0006}.pf-case-panel h2{font:700 32px var(--pf-display);margin:8px 0 14px}.pf-case-panel h3{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--pf-accent);margin:22px 0 5px}.pf-case-panel p{font-size:14px;line-height:1.6;color:var(--pf-muted)}.pf-case-links{display:flex;gap:16px;margin-top:22px;color:var(--pf-accent);font-weight:700}`;
  return {
    'package.json': JSON.stringify({ name: 'openfolio-export', private: true, type: 'module', scripts: { dev: 'vite', build: 'tsc --noEmit && vite build' }, dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' }, devDependencies: { '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0', vite: '^6.0.1', typescript: '^5.7.3' } }, null, 2),
    'tsconfig.json': JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['ES2022', 'DOM'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, noEmit: true, resolveJsonModule: true, esModuleInterop: true, skipLibCheck: true }, include: ['src'] }, null, 2),
    'index.html': `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(doc.description)}"><title>${escapeHtml(doc.title)}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
    'src/main.tsx': `import { createRoot } from 'react-dom/client';\nimport App from './App';\ncreateRoot(document.getElementById('root')!).render(<App />);`,
    'src/App.tsx': reactSource,
    'src/portfolio.json': JSON.stringify(doc, null, 2),
    'src/styles.css': css
  };
}
export async function exportReactZip(input: PortfolioDocument, images: Record<string, Blob> = {}): Promise<Blob> { const doc = parseDocument(input); const { default: JSZip } = await import('jszip'); const zip = new JSZip(); for (const [name, value] of Object.entries(exportReactFiles(doc))) zip.file(name, value, { date: new Date('2000-01-01T00:00:00.000Z') }); for (const asset of Object.values(doc.assets)) { if (!images[asset.id]) throw new Error(`Image ${asset.name} is unavailable.`); zip.file(`public/${assetFile(asset.id, asset.mime)}`, new Uint8Array(await images[asset.id].arrayBuffer())); } return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }); }
export function exportResumeHtml(input: PortfolioDocument): string { const doc = parseDocument(input); const get = (type: string) => doc.blocks.find(b => b.type === type)?.content || {}; const hero = get('hero'), timeline = get('timeline'), skills = get('skills'), projects = get('projects'); const arr = (v: unknown) => Array.isArray(v) ? v as Record<string, unknown>[] : []; return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(doc.title)} — Resume</title><style>body{font:14px/1.45 Arial,sans-serif;color:#171717;max-width:760px;margin:40px auto;padding:0 24px}h1{font-size:32px;margin:0}h2{font-size:17px;border-bottom:1px solid #333;padding-bottom:5px;margin-top:30px}h3{font-size:14px;margin:14px 0 2px}p{margin:4px 0 9px}.meta{color:#555}.row{display:flex;justify-content:space-between;gap:20px}@media print{body{margin:0;max-width:none}@page{margin:18mm}}</style></head><body><h1>${escapeHtml(doc.title.split('—')[0].trim())}</h1><p>${escapeHtml(hero.role)}</p><p class="meta">${escapeHtml(get('contact').email)}</p><p>${escapeHtml(hero.bio)}</p><h2>Experience</h2>${arr(timeline.items).map(x => `<div class="row"><h3>${escapeHtml(x.role)} · ${escapeHtml(x.organization)}</h3><span>${escapeHtml(x.period)}</span></div><p>${escapeHtml(x.description)}</p>`).join('')}<h2>Selected Projects</h2>${arr(projects.items).map(x => `<h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.description)}</p>`).join('')}<h2>Skills</h2>${arr(skills.groups).map(x => `<p><strong>${escapeHtml(x.name)}:</strong> ${escapeHtml(Array.isArray(x.items) ? x.items.join(', ') : '')}</p>`).join('')}</body></html>`; }
