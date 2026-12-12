/** Standalone, editable React source included in every React export. */
export const reactSource = `import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import portfolio from './portfolio.json';
import './styles.css';

type Entry = Record<string, unknown>;
type TextStyle = { font?: string; size?: number; weight?: number; color?: string; lineHeight?: number; letterSpacing?: number; align?: string; italic?: boolean; highlight?: string; link?: string };
type TextMark = { start: number; end: number; style: TextStyle };
type Block = { id: string; type: string; visible: boolean; content: Entry; text?: Record<string, { style: TextStyle; marks: TextMark[] }>; style: { accent?: string; radius?: number; surface: string; effect: string }; motion: { preset: string; trigger: string; duration: number; delay: number; once: boolean; hover: string } };
type Document = { title: string; designPreset?: string; blocks: Block[] };
const portfolioDoc = portfolio as Document;
const str = (value: unknown) => String(value ?? '');
const list = (value: unknown): Entry[] => Array.isArray(value) ? value.filter(item => item && typeof item === 'object') as Entry[] : [];
const fonts: Record<string, string> = { inter: 'Inter, Arial, sans-serif', georgia: 'Georgia, serif', arial: 'Arial, sans-serif', mono: 'Consolas, monospace', trebuchet: '"Trebuchet MS", Arial, sans-serif' };
function href(value: unknown): string {
  const raw = str(value).trim();
  if (!raw) return '#';
  try { const url = new URL(raw, 'https://openfolio.local'); return ['http:', 'https:', 'mailto:'].includes(url.protocol) || raw.startsWith('#') ? raw : '#'; }
  catch { return '#'; }
}
function Link({ url, children, className = '' }: { url: unknown; children: ReactNode; className?: string }) {
  const destination = href(url);
  return <a className={className} href={destination} target={destination.startsWith('http') ? '_blank' : undefined} rel={destination.startsWith('http') ? 'noopener noreferrer' : undefined}>{children} <span aria-hidden="true">↗</span></a>;
}
function styleOf(value: TextStyle): CSSProperties { return { fontFamily: value.font && value.font !== 'theme' ? fonts[value.font] : undefined, fontSize: value.size, fontWeight: value.weight, color: value.color, lineHeight: value.lineHeight, letterSpacing: value.letterSpacing, textAlign: value.align as CSSProperties['textAlign'], fontStyle: value.italic === undefined ? undefined : value.italic ? 'italic' : 'normal', backgroundColor: value.highlight }; }
function Text({ block, path, value, tag: Tag = 'span', className }: { block: Block; path: string; value: unknown; tag?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'strong'; className?: string }) {
  const source = str(value), data = block.text?.[path];
  const marks = (data?.marks ?? []).filter(mark => mark.start >= 0 && mark.end <= source.length && mark.start < mark.end);
  const points = [...new Set([0, source.length, ...marks.flatMap(mark => [mark.start, mark.end])])].sort((a, b) => a - b);
  const pieces = points.slice(0, -1).map((start, index) => { const end = points[index + 1]; return { text: source.slice(start, end), style: Object.assign({}, ...marks.filter(mark => mark.start <= start && mark.end >= end).map(mark => mark.style)) as TextStyle }; });
  return <Tag className={className} style={styleOf(data?.style ?? {})}>{pieces.map((piece, index) => { const formatted = <span style={styleOf(piece.style)}>{piece.text}</span>; return piece.style.link ? <a key={index} href={href(piece.style.link)} target="_blank" rel="noopener noreferrer" onClick={event => event.stopPropagation()}>{formatted}</a> : <span key={index}>{formatted}</span>; })}</Tag>;
}
function Eyebrow({ block, value }: { block: Block; value: unknown }) { return <div className="pf-eyebrow"><span className="pf-eyebrow-line"/><Text block={block} path="eyebrow" value={value}/></div>; }

function BlockContent({ block, openProject }: { block: Block; openProject: (item: Entry) => void }) {
  const c = block.content;
  const heading = <div className="pf-section-heading"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/></div>;
  switch (block.type) {
    case 'hero': return <div className="pf-hero-copy"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h1"/><div className="pf-hero-bottom"><div><Text block={block} path="role" value={c.role} tag="p" className="pf-role"/><Text block={block} path="bio" value={c.bio} tag="p" className="pf-bio"/><div className="pf-actions"><Link className="pf-button pf-primary" url={c.primaryUrl}>{str(c.primaryLabel)}</Link><Link className="pf-button pf-secondary" url={c.secondaryUrl}>{str(c.secondaryLabel)}</Link></div></div><div className="pf-orbit" aria-hidden="true"><div className="pf-orbit-inner">✳</div><span>DESIGN<br/>×<br/>CODE</span></div></div></div>;
    case 'stats': return <>{heading}<div className="pf-stat-grid">{list(c.items).map((item, index) => <div className="pf-stat" key={index}><div className="pf-stat-top">0{index + 1} <span>↗</span></div><Text block={block} path={'items.' + index + '.value'} value={item.value} tag="strong"/><Text block={block} path={'items.' + index + '.label'} value={item.label}/></div>)}</div></>;
    case 'projects': return <><div className="pf-section-heading pf-heading-row"><div><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/></div><span className="pf-side-note">A selection of things I've made<br/>with brilliant people.</span></div><div className="pf-project-grid">{list(c.items).map((item, index) => <article className="pf-project" key={index} tabIndex={0} role="button" aria-label={'Open ' + str(item.title) + ' case study'} onClick={event => { if (!(event.target as HTMLElement).closest('a')) openProject(item); }} onKeyDown={(event: KeyboardEvent<HTMLElement>) => { if ((event.key === 'Enter' || event.key === ' ') && !(event.target as HTMLElement).closest('a')) { event.preventDefault(); openProject(item); } }}><div className={'pf-project-art pf-art-' + (index % 4)}><span className="pf-art-mark">{str(item.title).slice(0, 1)}</span><span className="pf-art-index">0{index + 1} / PROJECT</span></div><div className="pf-project-meta"><div><Text block={block} path={'items.' + index + '.category'} value={item.category} className="pf-project-category"/><Text block={block} path={'items.' + index + '.title'} value={item.title} tag="h3"/><Text block={block} path={'items.' + index + '.description'} value={item.description} tag="p"/></div><span className="pf-project-arrow">↗</span></div><div className="pf-tags">{(Array.isArray(item.tags) ? item.tags : []).map((tag, tagIndex) => <span key={tagIndex}>{str(tag)}</span>)}</div></article>)}</div></>;
    case 'timeline': return <>{heading}<div className="pf-timeline">{list(c.items).map((item, index) => <div className="pf-timeline-item" key={index}><Text block={block} path={'items.' + index + '.period'} value={item.period} className="pf-period"/><div><Text block={block} path={'items.' + index + '.role'} value={item.role} tag="h3"/><Text block={block} path={'items.' + index + '.organization'} value={item.organization} tag="strong"/><Text block={block} path={'items.' + index + '.description'} value={item.description} tag="p"/></div><span className="pf-timeline-arrow">↗</span></div>)}</div></>;
    case 'skills': return <>{heading}<div className="pf-skills-grid">{list(c.groups).map((group, index) => <div className="pf-skill-group" key={index}><span className="pf-group-index">0{index + 1} / CAPABILITIES</span><Text block={block} path={'groups.' + index + '.name'} value={group.name} tag="h3"/><div className="pf-skill-tags">{(Array.isArray(group.items) ? group.items : []).map((item, itemIndex) => <span key={itemIndex}>{str(item)}</span>)}</div></div>)}</div></>;
    case 'contact': return <div className="pf-contact-inner"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/><Text block={block} path="bio" value={c.bio} tag="p"/><Link className="pf-contact-email" url={'mailto:' + str(c.email).replace(/^mailto:/, '')}>{str(c.email)}</Link><div className="pf-contact-footer"><span>HAVE A PROJECT? LET'S TALK.</span><div>{list(c.links).map((link, index) => <Link key={index} url={link.url}>{str(link.label)}</Link>)}</div></div></div>;
    case 'custom': {
      const srcDoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; img-src data: https:; style-src &apos;unsafe-inline&apos;"><style>body{font:16px system-ui;margin:20px;color:#222}</style>' + str(c.html);
      return <>{heading}<iframe className="pf-custom-frame" title={str(c.title || 'Custom content')} sandbox="" srcDoc={srcDoc}/></>;
    }
    default: return null;
  }
}

export default function App() {
  const [project, setProject] = useState<Entry | null>(null);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('pf-visible'); if (entry.target.getAttribute('data-once') !== 'false') observer.unobserve(entry.target); }
        else if (entry.target.getAttribute('data-once') === 'false') entry.target.classList.remove('pf-visible');
      }
    }, { threshold: .12 });
    globalThis.document.querySelectorAll('.pf-motion[data-trigger="scroll-into-view"]').forEach(item => observer.observe(item));
    globalThis.document.querySelectorAll('.pf-motion[data-trigger="mount"]').forEach(item => item.classList.add('pf-visible'));
    return () => observer.disconnect();
  }, []);
  useEffect(() => { if (!project) return; const close = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setProject(null); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [project]);

  return <div className="pf-site" data-design={portfolioDoc.designPreset || 'classic'}><header className="pf-wrap pf-nav"><a className="pf-brand" href="#top">{portfolioDoc.title.split('—')[0].trim()}<span>.</span></a><nav className="pf-nav-links" aria-label="Main navigation"><a href="#projects">WORK</a><a href="#timeline">ABOUT</a><a href="#contact">LET'S TALK ↗</a></nav></header><main id="top">{portfolioDoc.blocks.filter(block => block.visible).map(block => <section key={block.id} id={block.type} className={'pf-block pf-' + block.type + (block.motion.preset === 'none' ? '' : ' pf-motion pf-' + block.motion.preset)} data-block-id={block.id} data-trigger={block.motion.trigger} data-once={block.motion.once} data-hover={block.motion.hover} data-surface={block.style.surface} data-effect={block.style.effect} style={{ '--pf-duration': block.motion.duration + 'ms', '--pf-delay': block.motion.delay + 'ms', '--pf-accent': block.style.accent || undefined, '--pf-radius': block.style.radius === undefined ? undefined : block.style.radius + 'px' } as CSSProperties}><div className="pf-wrap"><BlockContent block={block} openProject={setProject}/></div></section>)}</main>{project && <div className="pf-case-overlay" onMouseDown={() => setProject(null)}><div className="pf-case-panel" role="dialog" aria-modal="true" aria-label={str(project.title) + ' case study'} onMouseDown={event => event.stopPropagation()}><button className="pf-case-close" aria-label="Close case study" onClick={() => setProject(null)}>×</button><span className="pf-eyebrow">CASE STUDY</span><h2>{str(project.title)}</h2><p>{str(project.description)}</p>{(['problem', 'approach', 'tradeoffs', 'outcome'] as const).map(key => Boolean(project[key]) && <div key={key}><h3>{key}</h3><p>{str(project[key])}</p></div>)}<div className="pf-case-links">{Boolean(project.url) && <Link url={project.url}>Live project</Link>}{Boolean(project.repository) && <Link url={project.repository}>Repository</Link>}</div></div></div>}</div>;
}
`;
