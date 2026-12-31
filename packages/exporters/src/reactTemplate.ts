/** Standalone, editable React source included in every React export. */
export const reactSource = `import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import portfolio from './portfolio.json';
import './styles.css';

const symbols:Record<string,string>={"circle":"M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20","diamond":"M12 1 23 12 12 23 1 12Z","star":"M12 1 15 9 23 9 17 14 19 23 12 18 5 23 7 14 1 9 9 9Z","arrow":"M2 10H15L9 4 12 1 23 12 12 23 9 20 15 14H2Z","heart":"M12 22 2 12C-4 4 6 -2 12 5 18 -2 28 4 22 12Z","spark":"M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0"};
type Entry = Record<string, unknown>;
type TextStyle = { font?: string; size?: number; weight?: number; color?: string; lineHeight?: number; letterSpacing?: number; align?: string; italic?: boolean; highlight?: string; link?: string };
type TextMark = { start: number; end: number; style: TextStyle };
type Media = { assetId: string | null; alt: string; decorative: boolean; fit: 'cover' | 'contain'; placement: 'above' | 'beside' | 'background'; focalX: number; focalY: number };
type Block = { id: string; type: string; visible: boolean; content: Entry; media?: Media; text?: Record<string, { style: TextStyle; marks: TextMark[] }>; style: { accent?: string; radius?: number; surface: string; effect: string }; motion: { preset: string; trigger: string; duration: number; delay: number; once: boolean; hover: string } };
type Document = { title: string; designPreset?: string; assets?: Record<string, { mime: string }>; blocks: Block[] };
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
function videoEmbed(value: unknown): string | null {
  try {
    const url = new URL(str(value));
    if (url.protocol !== 'https:') return null;
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
      const id = url.searchParams.get('v');
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    }
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.slice(1);
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    }
    if (['vimeo.com', 'www.vimeo.com'].includes(url.hostname)) {
      const id = url.pathname.slice(1);
      return /^\\d{1,20}$/.test(id) ? 'https://player.vimeo.com/video/' + id : null;
    }
  } catch { /* Invalid URL. */ }
  return null;
}
function Link({ url, children, className = '' }: { url: unknown; children: ReactNode; className?: string }) {
  const destination = href(url);
  return <a className={className} href={destination} target={destination.startsWith('http') ? '_blank' : undefined} rel={destination.startsWith('http') ? 'noopener noreferrer' : undefined}>{children} <span aria-hidden="true">↗</span></a>;
}
function styleOf(value: TextStyle): CSSProperties { return { fontFamily: value.font && value.font !== 'theme' ? fonts[value.font] : undefined, fontSize: value.size, fontWeight: value.weight, color: value.color, lineHeight: value.lineHeight, letterSpacing: value.letterSpacing, textAlign: value.align as CSSProperties['textAlign'], fontStyle: value.italic === undefined ? undefined : value.italic ? 'italic' : 'normal', backgroundColor: value.highlight }; }
function Text({ block, path, value, tag: Tag = 'span', className }: { block: Block; path: string; value: unknown; tag?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'blockquote' | 'strong'; className?: string }) {
  const source = str(value), data = block.text?.[path];
  const marks = (data?.marks ?? []).filter(mark => mark.start >= 0 && mark.end <= source.length && mark.start < mark.end);
  const points = [...new Set([0, source.length, ...marks.flatMap(mark => [mark.start, mark.end])])].sort((a, b) => a - b);
  const pieces = points.slice(0, -1).map((start, index) => { const end = points[index + 1]; return { text: source.slice(start, end), style: Object.assign({}, ...marks.filter(mark => mark.start <= start && mark.end >= end).map(mark => mark.style)) as TextStyle }; });
  return <Tag data-text-path={path} className={className} style={styleOf(data?.style ?? {})}>{pieces.map((piece, index) => { const formatted = <span style={styleOf(piece.style)}>{piece.text}</span>; return piece.style.link ? <a key={index} href={href(piece.style.link)} target="_blank" rel="noopener noreferrer" onClick={event => event.stopPropagation()}>{formatted}</a> : <span key={index}>{formatted}</span>; })}</Tag>;
}
function Eyebrow({ block, value }: { block: Block; value: unknown }) { return <div className="pf-eyebrow"><span className="pf-eyebrow-line"/><Text block={block} path="eyebrow" value={value}/></div>; }
function MediaImage({ id, alt = '', decorative = false, fit = 'cover', focalX = 50, focalY = 50, eager = false }: { id: unknown; alt?: string; decorative?: boolean; fit?: 'cover' | 'contain'; focalX?: number; focalY?: number; eager?: boolean }) {
  const asset = typeof id === 'string' ? portfolioDoc.assets?.[id] : undefined;
  if (!asset) return <div className="pf-media-placeholder">Add an image</div>;
  const ext: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' };
  return <img src={'/assets/' + id + '.' + ext[asset.mime]} alt={decorative ? '' : alt} loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ objectFit: fit, objectPosition: focalX + '% ' + focalY + '%' }}/>;
}

function BlockContent({ block, openProject }: { block: Block; openProject: (item: Entry) => void }) {
  const c = block.content;
  const heading = <div className="pf-section-heading"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/></div>;
  switch (block.type) {
    case 'hero': return <div className="pf-hero-copy"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h1"/><div className="pf-hero-bottom"><div><Text block={block} path="role" value={c.role} tag="p" className="pf-role"/><Text block={block} path="bio" value={c.bio} tag="p" className="pf-bio"/><div className="pf-actions"><Link className="pf-button pf-primary" url={c.primaryUrl}>{str(c.primaryLabel)}</Link><Link className="pf-button pf-secondary" url={c.secondaryUrl}>{str(c.secondaryLabel)}</Link></div></div><div className="pf-orbit" aria-hidden="true"><div className="pf-orbit-inner">✳</div><span>DESIGN<br/>×<br/>CODE</span></div></div></div>;
    case 'stats': return <>{heading}<div className="pf-stat-grid">{list(c.items).map((item, index) => <div className="pf-stat" key={index}><div className="pf-stat-top">0{index + 1} <span>↗</span></div><Text block={block} path={'items.' + index + '.value'} value={item.value} tag="strong"/><Text block={block} path={'items.' + index + '.label'} value={item.label}/></div>)}</div></>;
    case 'projects': return <><div className="pf-section-heading pf-heading-row"><div><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/></div><span className="pf-side-note">A selection of things I've made<br/>with brilliant people.</span></div><div className="pf-project-grid">{list(c.items).map((item, index) => <article className="pf-project" key={index} tabIndex={0} role="button" aria-label={'Open ' + str(item.title) + ' case study'} onClick={event => { if (!(event.target as HTMLElement).closest('a')) openProject(item); }} onKeyDown={(event: KeyboardEvent<HTMLElement>) => { if ((event.key === 'Enter' || event.key === ' ') && !(event.target as HTMLElement).closest('a')) { event.preventDefault(); openProject(item); } }}><div className={'pf-project-art pf-art-' + (index % 4)}>{item.imageId ? <MediaImage id={item.imageId} alt={str(item.imageAlt)}/> : <span className="pf-art-mark">{str(item.title).slice(0, 1)}</span>}<span className="pf-art-index">0{index + 1} / PROJECT</span></div><div className="pf-project-meta"><div><Text block={block} path={'items.' + index + '.category'} value={item.category} className="pf-project-category"/><Text block={block} path={'items.' + index + '.title'} value={item.title} tag="h3"/><Text block={block} path={'items.' + index + '.description'} value={item.description} tag="p"/></div><span className="pf-project-arrow">↗</span></div><div className="pf-tags">{(Array.isArray(item.tags) ? item.tags : []).map((tag, tagIndex) => <span key={tagIndex}>{str(tag)}</span>)}</div></article>)}</div></>;
    case 'timeline': return <>{heading}<div className="pf-timeline">{list(c.items).map((item, index) => <div className="pf-timeline-item" key={index}><Text block={block} path={'items.' + index + '.period'} value={item.period} className="pf-period"/><div><Text block={block} path={'items.' + index + '.role'} value={item.role} tag="h3"/><Text block={block} path={'items.' + index + '.organization'} value={item.organization} tag="strong"/><Text block={block} path={'items.' + index + '.description'} value={item.description} tag="p"/></div><span className="pf-timeline-arrow">↗</span></div>)}</div></>;
    case 'skills': return <>{heading}<div className="pf-skills-grid">{list(c.groups).map((group, index) => <div className="pf-skill-group" key={index}><span className="pf-group-index">0{index + 1} / CAPABILITIES</span><Text block={block} path={'groups.' + index + '.name'} value={group.name} tag="h3"/><div className="pf-skill-tags">{(Array.isArray(group.items) ? group.items : []).map((item, itemIndex) => <span key={itemIndex}>{str(item)}</span>)}</div></div>)}</div></>;
    case 'contact': return <div className="pf-contact-inner"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/><Text block={block} path="bio" value={c.bio} tag="p"/><Link className="pf-contact-email" url={'mailto:' + str(c.email).replace(/^mailto:/, '')}>{str(c.email)}</Link><div className="pf-contact-footer"><span>HAVE A PROJECT? LET'S TALK.</span><div>{list(c.links).map((link, index) => <Link key={index} url={link.url}>{str(link.label)}</Link>)}</div></div></div>;
    case 'image': return <>{heading}<figure className="pf-image-figure"><MediaImage id={block.media?.assetId} alt={block.media?.alt} decorative={block.media?.decorative} fit={block.media?.fit} focalX={block.media?.focalX} focalY={block.media?.focalY}/>{Boolean(c.caption) && <figcaption><Text block={block} path="caption" value={c.caption}/></figcaption>}</figure></>;
    case 'gallery': return <>{heading}{block.media?.assetId && <figure className="pf-image-figure"><MediaImage id={block.media.assetId} alt={block.media.alt} decorative={block.media.decorative} fit={block.media.fit} focalX={block.media.focalX} focalY={block.media.focalY}/></figure>}<div className="pf-gallery-grid">{list(c.items).map((item, index) => <figure key={index}><MediaImage id={item.assetId} alt={str(item.alt)} decorative={Boolean(item.decorative)}/>{Boolean(item.caption) && <figcaption><Text block={block} path={'items.' + index + '.caption'} value={item.caption}/></figcaption>}</figure>)}</div></>;
    case 'text': return <div className="pf-text-section"><Eyebrow block={block} value={c.eyebrow}/><Text block={block} path="title" value={c.title} tag="h2"/><Text block={block} path="body" value={c.body} tag="p" className="pf-text-body"/></div>;
    case 'composition': return <>{heading}<div className="pf-composition-grid">{list(c.items).map((item, index) => {
      const kind = str(item.kind), prefix = 'items.' + index;
      const media = Boolean(item.assetId) && <MediaImage id={item.assetId} alt={str(item.alt)} decorative={Boolean(item.decorative)}/>;
      return <article data-item-id={str(item.id)} key={str(item.id)} className={'pf-composition-item pf-compose-' + kind} data-tone={str(item.tone)} style={{ '--pf-item-span': Number(item.span) || 6, '--pf-item-tablet-span': Number(item.tabletSpan) || 12, '--pf-item-mobile-span': Number(item.mobileSpan) || 12 } as CSSProperties}>
        {kind === 'shape' ? <svg width="100%" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={Object.prototype.hasOwnProperty.call(symbols,str(item.title))?symbols[str(item.title)]:symbols.spark}/></svg> : kind === 'image' ? <>{media || <div className="pf-media-placeholder">Add an image</div>}{Boolean(item.body) && <Text block={block} path={prefix + '.body'} value={item.body} tag="p"/>}</>
          : kind === 'button' ? (Boolean(item.url) ? <Link className="pf-compose-button" url={item.url}>{str(item.title)}</Link> : <span className="pf-compose-button">Add a link</span>)
          : kind === 'badge' ? <Text block={block} path={prefix + '.title'} value={item.title} tag="h4"/>
          : kind === 'details' ? <>{Boolean(item.eyebrow) && <Text block={block} path={prefix + '.eyebrow'} value={item.eyebrow} className="pf-compose-eyebrow"/>}<details className="pf-compose-details"><summary><Text block={block} path={prefix + '.title'} value={item.title}/></summary><Text block={block} path={prefix + '.body'} value={item.body} tag="p"/></details></>
          : kind === 'video' ? <>{videoEmbed(item.url) ? <iframe className="pf-compose-video" src={videoEmbed(item.url)!} title={str(item.title || 'Video')} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen/> : <div className="pf-media-placeholder">Add a valid YouTube or Vimeo URL</div>}{Boolean(item.eyebrow) && <Text block={block} path={prefix + '.eyebrow'} value={item.eyebrow} className="pf-compose-eyebrow"/>}<Text block={block} path={prefix + '.title'} value={item.title} tag="h4"/><Text block={block} path={prefix + '.body'} value={item.body} tag="p"/></>
          : <>{media}{!media && Boolean(item.art) && <div className="pf-compose-art" aria-hidden="true"><span>{str(item.title).slice(0, 2).toUpperCase()}</span><i/><b/></div>}{Boolean(item.eyebrow) && <Text block={block} path={prefix + '.eyebrow'} value={item.eyebrow} className="pf-compose-eyebrow"/>}{kind === 'quote' ? <><Text block={block} path={prefix + '.body'} value={item.body} tag="blockquote"/><Text block={block} path={prefix + '.title'} value={item.title} tag="h4"/></> : <><Text block={block} path={prefix + '.title'} value={item.title} tag={kind === 'text' ? 'h3' : 'h4'}/><Text block={block} path={prefix + '.body'} value={item.body} tag="p"/></>}{kind === 'card' && Boolean(item.url) && <Link className="pf-compose-link" url={item.url}>Explore</Link>}</>}
      </article>;
    })}</div></>;
    case 'custom': {
      const srcDoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; img-src data: https:; style-src &apos;unsafe-inline&apos;"><style>body{font:16px system-ui;margin:20px;color:#222}</style>' + str(c.html);
      return <>{heading}<iframe className="pf-custom-frame" title={str(c.title || 'Custom content')} sandbox="" srcDoc={srcDoc}/></>;
    }
    default: return null;
  }
}
function SectionContent({ block, openProject }: { block: Block; openProject: (item: Entry) => void }) {
  const core = <BlockContent block={block} openProject={openProject}/>;
  if (!block.media?.assetId || block.type === 'image' || block.type === 'gallery') return core;
  return <div className={'pf-media-layout pf-media-' + block.media.placement}><div className="pf-media-content">{core}</div><figure className="pf-media-side"><MediaImage id={block.media.assetId} alt={block.media.alt} decorative={block.media.decorative} fit={block.media.fit} focalX={block.media.focalX} focalY={block.media.focalY} eager={block.type === 'hero'}/></figure></div>;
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

  const visible = portfolioDoc.blocks.filter(block => block.visible);
  const nav = ([['projects', 'WORK'], ['timeline', 'ABOUT'], ['contact', "LET'S TALK ↗"]] as const).filter(([type]) => visible.some(block => block.type === type || (block.type === 'composition' && block.content.anchor === type)));
  const seen = new Set<string>();
  return <div className="pf-site" data-design={portfolioDoc.designPreset || 'classic'}><header className="pf-wrap pf-nav"><a className="pf-brand" href="#top">{portfolioDoc.title.split('—')[0].trim()}<span>.</span></a><nav className="pf-nav-links" aria-label="Main navigation">{nav.map(([type, label]) => <a key={type} href={'#' + type}>{label}</a>)}</nav></header><main id="top">{visible.map(block => { const anchor = block.type === 'composition' && typeof block.content.anchor === 'string' ? block.content.anchor : block.type; const sectionId = seen.has(anchor) ? anchor + '-' + block.id : anchor; seen.add(anchor); return <section key={block.id} id={sectionId} className={'pf-block pf-' + block.type + (block.motion.preset === 'none' ? '' : ' pf-motion pf-' + block.motion.preset)} data-block-id={block.id} data-trigger={block.motion.trigger} data-once={block.motion.once} data-hover={block.motion.hover} data-surface={block.style.surface} data-effect={block.style.effect} style={{ '--pf-duration': block.motion.duration + 'ms', '--pf-delay': block.motion.delay + 'ms', '--pf-accent': block.style.accent || undefined, '--pf-radius': block.style.radius === undefined ? undefined : block.style.radius + 'px' } as CSSProperties}><div className="pf-wrap"><SectionContent block={block} openProject={setProject}/></div></section>; })}</main>{project && <div className="pf-case-overlay" onMouseDown={() => setProject(null)}><div className="pf-case-panel" role="dialog" aria-modal="true" aria-label={str(project.title) + ' case study'} onMouseDown={event => event.stopPropagation()}><button className="pf-case-close" aria-label="Close case study" onClick={() => setProject(null)}>×</button>{Boolean(project.imageId) && <MediaImage id={project.imageId} alt={str(project.imageAlt)}/>}<span className="pf-eyebrow">CASE STUDY</span><h2>{str(project.title)}</h2><p>{str(project.description)}</p>{(['problem', 'approach', 'tradeoffs', 'outcome'] as const).map(key => Boolean(project[key]) && <div key={key}><h3>{key}</h3><p>{str(project[key])}</p></div>)}<div className="pf-case-links">{Boolean(project.url) && <Link url={project.url}>Live project</Link>}{Boolean(project.repository) && <Link url={project.repository}>Repository</Link>}</div></div></div>}</div>;
}
`;
