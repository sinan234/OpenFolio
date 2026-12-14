export type ColorMode = 'light' | 'dark';
export type ThemeTokens = { background: string; surface: string; surfaceAlt: string; foreground: string; muted: string; accent: string; accentText: string; border: string; display: string; body: string; radius: number; shadow: string; label: string; description: string };
export type Theme = { id: string; name: string; light: ThemeTokens; dark: ThemeTokens };
const make = (label: string, description: string, palette: Omit<ThemeTokens, 'label' | 'description'>): ThemeTokens => ({ ...palette, label, description });
export const themes: Theme[] = [
  { id: 'obsidian', name: 'Obsidian Bento', light: make('OBSIDIAN BENTO', 'Engineered elegance', { background: '#f5f6f4', surface: '#ffffff', surfaceAlt: '#e9ece9', foreground: '#15211f', muted: '#596761', accent: '#416b55', accentText: '#ffffff', border: '#cbd3cd', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 18, shadow: '0 16px 50px rgba(18, 40, 28, .08)' }), dark: make('OBSIDIAN BENTO', 'Engineered elegance', { background: '#0c1411', surface: '#131e19', surfaceAlt: '#1c2a23', foreground: '#eaf2e9', muted: '#9daea1', accent: '#b7f575', accentText: '#142013', border: '#314238', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 18, shadow: '0 18px 60px rgba(0, 0, 0, .22)' }) },
  { id: 'swiss', name: 'Swiss Editorial', light: make('SWISS EDITORIAL', 'Type with intent', { background: '#f8f6f0', surface: '#fffdf7', surfaceAlt: '#eae7de', foreground: '#171714', muted: '#69685e', accent: '#d33224', accentText: '#ffffff', border: '#c8c5ba', display: 'Georgia, serif', body: 'Arial, sans-serif', radius: 2, shadow: 'none' }), dark: make('SWISS EDITORIAL', 'Type with intent', { background: '#191916', surface: '#23231f', surfaceAlt: '#30302b', foreground: '#f5f1e8', muted: '#b0aca1', accent: '#ff6e59', accentText: '#1b1715', border: '#4d4b42', display: 'Georgia, serif', body: 'Arial, sans-serif', radius: 2, shadow: 'none' }) },
  { id: 'aurora', name: 'Aurora Glass', light: make('AURORA GLASS', 'Soft dimensionality', { background: '#f2f3fa', surface: '#ffffffbb', surfaceAlt: '#eceafa', foreground: '#1d2042', muted: '#626584', accent: '#6356db', accentText: '#ffffff', border: '#d7d3ed', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 26, shadow: '0 22px 60px rgba(74, 61, 143, .13)' }), dark: make('AURORA GLASS', 'Soft dimensionality', { background: '#111329', surface: '#242544aa', surfaceAlt: '#303052', foreground: '#f7f5ff', muted: '#b8b4d3', accent: '#b5a7ff', accentText: '#17132c', border: '#555070', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 26, shadow: '0 22px 70px rgba(3, 2, 25, .32)' }) },
  { id: 'brutalist', name: 'Neo-Brutalist', light: make('NEO-BRUTALIST', 'Bold and unapologetic', { background: '#f8f2dc', surface: '#fffcf3', surfaceAlt: '#ffe375', foreground: '#191919', muted: '#4c493f', accent: '#ec593f', accentText: '#171717', border: '#191919', display: 'Arial Black, Arial, sans-serif', body: 'Arial, sans-serif', radius: 0, shadow: '6px 6px 0 #191919' }), dark: make('NEO-BRUTALIST', 'Bold and unapologetic', { background: '#20201e', surface: '#2d2d2a', surfaceAlt: '#494536', foreground: '#faf4df', muted: '#c6bea9', accent: '#ffdd64', accentText: '#191919', border: '#faf4df', display: 'Arial Black, Arial, sans-serif', body: 'Arial, sans-serif', radius: 0, shadow: '6px 6px 0 #faf4df' }) },
  { id: 'gallery', name: 'Minimalist Gallery', light: make('MINIMALIST GALLERY', 'Space for the work', { background: '#fafaf8', surface: '#ffffff', surfaceAlt: '#f0efec', foreground: '#21211f', muted: '#777670', accent: '#4b5649', accentText: '#ffffff', border: '#deded9', display: 'Georgia, serif', body: 'Arial, sans-serif', radius: 8, shadow: '0 14px 40px rgba(0, 0, 0, .05)' }), dark: make('MINIMALIST GALLERY', 'Space for the work', { background: '#171817', surface: '#202220', surfaceAlt: '#2a2d29', foreground: '#f3f2ec', muted: '#aaa9a0', accent: '#d2dbc8', accentText: '#1e231c', border: '#3a3c37', display: 'Georgia, serif', body: 'Arial, sans-serif', radius: 8, shadow: '0 14px 40px rgba(0, 0, 0, .2)' }) },
  { id: 'terminal', name: 'Terminal & Systems', light: make('TERMINAL & SYSTEMS', 'Signals, clearly', { background: '#edf2ed', surface: '#ffffff', surfaceAlt: '#e0e9df', foreground: '#10241a', muted: '#54705d', accent: '#147c42', accentText: '#ffffff', border: '#bbd3c0', display: 'Consolas, monospace', body: 'Consolas, monospace', radius: 6, shadow: '0 0 0 1px #bbd3c0' }), dark: make('TERMINAL & SYSTEMS', 'Signals, clearly', { background: '#07110b', surface: '#0d1c12', surfaceAlt: '#172a1c', foreground: '#daf7db', muted: '#8cac91', accent: '#64e687', accentText: '#08160c', border: '#31553b', display: 'Consolas, monospace', body: 'Consolas, monospace', radius: 6, shadow: '0 0 0 1px #31553b' }) },
  { id: 'signal', name: 'Paper & Signal', light: make('PAPER & SIGNAL', 'Warm editorial clarity', { background: '#f6f3ee', surface: '#fffdfa', surfaceAlt: '#eee8df', foreground: '#20202a', muted: '#65616a', accent: '#b94221', accentText: '#ffffff', border: '#ddd7cf', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 14, shadow: '0 18px 45px rgba(45, 32, 25, .07)' }), dark: make('PAPER & SIGNAL', 'Warm editorial clarity', { background: '#15151d', surface: '#22212a', surfaceAlt: '#302d34', foreground: '#f7f1e9', muted: '#b6aaa6', accent: '#ff7952', accentText: '#1b1615', border: '#474149', display: 'Inter, Arial, sans-serif', body: 'Inter, Arial, sans-serif', radius: 14, shadow: '0 18px 50px rgba(0, 0, 0, .25)' }) }
];
export const getTheme = (id: string) => themes.find(t => t.id === id) ?? themes[0];
export function themeVars(tokens: ThemeTokens): Record<string, string> { return { '--pf-bg': tokens.background, '--pf-surface': tokens.surface, '--pf-surface-alt': tokens.surfaceAlt, '--pf-fg': tokens.foreground, '--pf-muted': tokens.muted, '--pf-accent': tokens.accent, '--pf-accent-text': tokens.accentText, '--pf-border': tokens.border, '--pf-display': tokens.display, '--pf-body': tokens.body, '--pf-radius': `${tokens.radius}px`, '--pf-shadow': tokens.shadow }; }
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => { const normalized = hex.replace('#', ''); if (!/^[0-9a-f]{6}$/i.test(normalized)) return 0; const rgb = [0, 2, 4].map(i => parseInt(normalized.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722; }; const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

export const designPresets = [
  { id: 'classic', name: 'Studio', description: 'Split portrait hero and offset cards' },
  { id: 'editorial', name: 'Editorial', description: 'Overlapping type and magazine stories' },
  { id: 'case-study', name: 'Case Study', description: 'Portrait-first intro and project rows' },
  { id: 'gallery', name: 'Visual Gallery', description: 'Full-bleed image and visual grid' },
  { id: 'developer', name: 'Developer', description: 'Monospace layout and technical cards' }
] as const;

export const designPresetCss = `
.pf-site[data-design="editorial"] .pf-hero{padding-top:145px;padding-bottom:150px}
.pf-site[data-design="editorial"] .pf-hero h1{font-weight:400;font-size:calc(108px * var(--pf-type-scale,1));line-height:.97;max-width:860px}
.pf-site[data-design="editorial"] .pf-section-heading h2{font-weight:400;font-size:calc(68px * var(--pf-type-scale,1))}
.pf-site[data-design="editorial"] .pf-project-grid{grid-template-columns:1.3fr .7fr;gap:42px}
.pf-site[data-design="editorial"] .pf-project:nth-child(3n){grid-column:1/-1;max-width:70%}
.pf-site[data-design="editorial"] .pf-project-art{height:340px}
.pf-site[data-design="case-study"] .pf-hero{padding-bottom:75px}
.pf-site[data-design="case-study"] .pf-project-grid{grid-template-columns:1fr}
.pf-site[data-design="case-study"] .pf-project{display:grid;grid-template-columns:42% 1fr;gap:34px;padding:0 0 28px;border-bottom:1px solid var(--pf-border)}
.pf-site[data-design="case-study"] .pf-project-art{height:280px}
.pf-site[data-design="case-study"] .pf-project-meta{align-self:center}
.pf-site[data-design="case-study"] .pf-tags{grid-column:2;margin-top:-70px;align-self:end}
.pf-site[data-design="gallery"] .pf-project-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.pf-site[data-design="gallery"] .pf-project-art{height:330px}
.pf-site[data-design="gallery"] .pf-project:nth-child(3n + 2) .pf-project-art{height:410px}
.pf-site[data-design="gallery"] .pf-project h3{font-size:23px}
.pf-site[data-design="gallery"] .pf-project p{font-size:12px}
.pf-site[data-design="developer"] .pf-nav,.pf-site[data-design="developer"] .pf-block{border-bottom:1px solid var(--pf-border)}
.pf-site[data-design="developer"] .pf-block{padding-top:70px;padding-bottom:70px}
.pf-site[data-design="developer"] .pf-hero h1{font-size:calc(72px * var(--pf-type-scale,1));max-width:830px}
.pf-site[data-design="developer"] .pf-project-art{height:160px;border:1px solid var(--pf-border);background:var(--pf-surface-alt)}
.pf-site[data-design="developer"] .pf-project-grid{gap:36px}
.pf-site[data-design="developer"] .pf-eyebrow{font-family:Consolas,monospace}
@container(max-width:700px){
  .pf-site[data-design="editorial"] .pf-hero{padding-top:70px;padding-bottom:80px}
  .pf-site[data-design="editorial"] .pf-hero h1{font-size:calc(56px * var(--pf-type-scale,1))}
  .pf-site[data-design="editorial"] .pf-section-heading h2{font-size:calc(38px * var(--pf-type-scale,1))}
  .pf-site[data-design="editorial"] .pf-project-grid,.pf-site[data-design="case-study"] .pf-project-grid,.pf-site[data-design="gallery"] .pf-project-grid{grid-template-columns:1fr}
  .pf-site[data-design="editorial"] .pf-project:nth-child(3n){max-width:none}
  .pf-site[data-design="case-study"] .pf-project{display:block}
  .pf-site[data-design="case-study"] .pf-tags{margin-top:14px}
  .pf-site[data-design="gallery"] .pf-project-art,.pf-site[data-design="gallery"] .pf-project:nth-child(3n + 2) .pf-project-art{height:250px}
  .pf-site[data-design="developer"] .pf-hero h1{font-size:calc(48px * var(--pf-type-scale,1))}
}
`;

export const designCompositionCss = `
.pf-hero .pf-media-layout .pf-orbit{display:none}
.pf-site[data-design="classic"] .pf-hero .pf-media-beside{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:62px}
.pf-site[data-design="classic"] .pf-hero .pf-media-side{aspect-ratio:4/5;max-height:580px;box-shadow:var(--pf-shadow)}
.pf-site[data-design="classic"] .pf-hero h1{font-size:clamp(54px,5.4vw,76px);margin-bottom:35px}
.pf-site[data-design="classic"] .pf-hero-bottom{display:block}
.pf-site[data-design="classic"] .pf-stats .pf-stat:nth-child(2){transform:translateY(24px)}
.pf-site[data-design="classic"] .pf-project:nth-child(even){transform:translateY(42px)}

.pf-site[data-design="editorial"] .pf-nav{border-bottom:2px solid var(--pf-fg)}
.pf-site[data-design="editorial"] .pf-hero .pf-media-beside{grid-template-columns:minmax(0,1.38fr) minmax(0,.62fr);gap:0}
.pf-site[data-design="editorial"] .pf-hero .pf-media-content{position:relative;z-index:2;margin-right:-120px}
.pf-site[data-design="editorial"] .pf-hero .pf-media-side{aspect-ratio:3/4;border-radius:0;max-height:620px;filter:saturate(.7)}
.pf-site[data-design="editorial"] .pf-hero h1{font-family:Georgia,serif;font-size:clamp(66px,7vw,112px);font-weight:400;max-width:850px;margin-bottom:42px}
.pf-site[data-design="editorial"] .pf-hero-bottom{display:block}
.pf-site[data-design="editorial"] .pf-stats{background:transparent}
.pf-site[data-design="editorial"] .pf-stat{border:0;border-right:1px solid var(--pf-border);border-radius:0;background:transparent;padding-left:8px}
.pf-site[data-design="editorial"] .pf-project-grid{grid-template-columns:1fr;gap:66px}
.pf-site[data-design="editorial"] .pf-project{display:grid;grid-template-columns:1.15fr .85fr;gap:34px;align-items:center;border-top:1px solid var(--pf-border);padding-top:26px}
.pf-site[data-design="editorial"] .pf-project:nth-child(even) .pf-project-art{order:2}
.pf-site[data-design="editorial"] .pf-project:nth-child(3n){max-width:none}
.pf-site[data-design="editorial"] .pf-project-art{height:320px}
.pf-site[data-design="editorial"] .pf-project-meta{padding-top:0}
.pf-site[data-design="editorial"] .pf-tags{grid-column:2}

.pf-site[data-design="case-study"] .pf-hero .pf-media-beside{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:64px}
.pf-site[data-design="case-study"] .pf-hero .pf-media-side{order:-1;aspect-ratio:4/5;max-height:560px}
.pf-site[data-design="case-study"] .pf-hero h1{font-size:clamp(54px,5.6vw,82px);margin-bottom:36px}
.pf-site[data-design="case-study"] .pf-hero-bottom{display:block}
.pf-site[data-design="case-study"] .pf-project-grid{grid-template-columns:1fr;gap:0}
.pf-site[data-design="case-study"] .pf-project{display:grid;grid-template-columns:48% 1fr;gap:28px 42px;padding:32px 0;border-bottom:1px solid var(--pf-border)}
.pf-site[data-design="case-study"] .pf-project-art{height:320px}
.pf-site[data-design="case-study"] .pf-project-meta{padding-top:0;align-self:center}
.pf-site[data-design="case-study"] .pf-project h3{font-size:clamp(28px,3vw,42px)}
.pf-site[data-design="case-study"] .pf-tags{grid-column:2;margin:-90px 0 0;align-self:end}
.pf-site[data-design="case-study"] .pf-timeline-item{grid-template-columns:160px 1fr 24px}

.pf-site[data-design="gallery"] .pf-hero{padding:0;background:#0c1511;color:#fff}
.pf-site[data-design="gallery"] .pf-hero>.pf-wrap{max-width:none;padding:0}
.pf-site[data-design="gallery"] .pf-hero .pf-media-layout{display:block;min-height:680px}
.pf-site[data-design="gallery"] .pf-hero .pf-media-content{position:relative;z-index:2;max-width:1200px;margin:auto;padding:125px 52px 90px}
.pf-site[data-design="gallery"] .pf-hero .pf-media-side{position:absolute;inset:0;z-index:0;max-height:none;border-radius:0;aspect-ratio:auto;opacity:.68}
.pf-site[data-design="gallery"] .pf-hero .pf-media-side img{max-height:none}
.pf-site[data-design="gallery"] .pf-hero .pf-media-side:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#07110de8 0%,#07110d94 55%,#07110d35 100%)}
.pf-site[data-design="gallery"] .pf-hero .pf-eyebrow{color:#b7f575}
.pf-site[data-design="gallery"] .pf-hero h1{font-size:clamp(72px,7vw,116px);max-width:970px;margin-bottom:45px}
.pf-site[data-design="gallery"] .pf-hero-bottom{display:block}
.pf-site[data-design="gallery"] .pf-hero .pf-bio{color:#e0eee3}
.pf-site[data-design="gallery"] .pf-hero .pf-secondary{border-color:#ffffffaa;color:#fff}
.pf-site[data-design="gallery"] .pf-project-grid{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:18px}
.pf-site[data-design="gallery"] .pf-project:nth-child(3n + 2){padding-top:70px}
.pf-site[data-design="gallery"] .pf-project-art{height:330px}
.pf-site[data-design="gallery"] .pf-project:nth-child(3n + 2) .pf-project-art{height:410px}
.pf-site[data-design="gallery"] .pf-stat{border:0;background:transparent}

.pf-site[data-design="developer"] .pf-nav,.pf-site[data-design="developer"] .pf-block{border-bottom:1px solid var(--pf-border)}
.pf-site[data-design="developer"] .pf-nav:before{content:'>_';font:700 18px Consolas,monospace;color:var(--pf-accent);margin-right:12px}
.pf-site[data-design="developer"] .pf-hero .pf-media-beside{grid-template-columns:minmax(0,1fr) 280px;gap:54px}
.pf-site[data-design="developer"] .pf-hero .pf-media-side{aspect-ratio:1;border:1px solid var(--pf-border);border-radius:0;filter:grayscale(1)}
.pf-site[data-design="developer"] .pf-hero h1{font-family:Consolas,monospace;font-size:clamp(48px,5vw,70px);font-weight:700;letter-spacing:-.075em;max-width:800px;margin-bottom:38px}
.pf-site[data-design="developer"] .pf-hero-bottom{display:block}
.pf-site[data-design="developer"] .pf-eyebrow{font-family:Consolas,monospace}
.pf-site[data-design="developer"] .pf-stat{border-radius:0;background:transparent;border-left:3px solid var(--pf-accent)}
.pf-site[data-design="developer"] .pf-project-grid{grid-template-columns:1fr;gap:0}
.pf-site[data-design="developer"] .pf-project{display:grid;grid-template-columns:210px 1fr;gap:28px;border-bottom:1px solid var(--pf-border);padding:22px 0}
.pf-site[data-design="developer"] .pf-project-art{height:150px;border:1px solid var(--pf-border);border-radius:0}
.pf-site[data-design="developer"] .pf-project-meta{padding-top:0}
.pf-site[data-design="developer"] .pf-tags{grid-column:2;margin-top:-55px;align-self:end}
.pf-site[data-design="developer"] .pf-text-section h2{font-family:Consolas,monospace}

@container(max-width:900px){
  .pf-site[data-design="classic"] .pf-hero .pf-media-beside,.pf-site[data-design="editorial"] .pf-hero .pf-media-beside,.pf-site[data-design="case-study"] .pf-hero .pf-media-beside,.pf-site[data-design="developer"] .pf-hero .pf-media-beside{grid-template-columns:1fr;gap:30px}
  .pf-site[data-design="editorial"] .pf-hero .pf-media-content{margin-right:0}
  .pf-site[data-design="case-study"] .pf-hero .pf-media-side{order:0}
  .pf-site[data-design="developer"] .pf-hero .pf-media-side{max-width:380px}
  .pf-site[data-design="editorial"] .pf-project,.pf-site[data-design="case-study"] .pf-project,.pf-site[data-design="developer"] .pf-project{display:block}
  .pf-site[data-design="editorial"] .pf-project:nth-child(even) .pf-project-art{order:0}
  .pf-site[data-design="editorial"] .pf-tags,.pf-site[data-design="case-study"] .pf-tags,.pf-site[data-design="developer"] .pf-tags{margin:14px 0 0}
  .pf-site[data-design="gallery"] .pf-project-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pf-site[data-design="gallery"] .pf-hero .pf-media-content{padding:85px 34px}
}
@container(max-width:700px){
  .pf-site[data-design="classic"] .pf-project:nth-child(even),.pf-site[data-design="classic"] .pf-stats .pf-stat:nth-child(2){transform:none}
  .pf-site[data-design="editorial"] .pf-hero h1,.pf-site[data-design="case-study"] .pf-hero h1,.pf-site[data-design="developer"] .pf-hero h1{font-size:clamp(44px,11vw,64px)}
  .pf-site[data-design="gallery"] .pf-hero .pf-media-layout{min-height:590px}
  .pf-site[data-design="gallery"] .pf-hero .pf-media-content{padding:80px 22px}
  .pf-site[data-design="gallery"] .pf-hero h1{font-size:clamp(50px,11vw,72px)}
  .pf-site[data-design="gallery"] .pf-project-grid{grid-template-columns:1fr}
  .pf-site[data-design="gallery"] .pf-project:nth-child(3n + 2){padding-top:0}
  .pf-site[data-design="developer"] .pf-nav:before{display:none}
}
`;
