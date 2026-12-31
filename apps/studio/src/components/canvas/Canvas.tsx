import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Command, Expand, History, Shrink, Type, ZoomIn, ZoomOut, X } from 'lucide-react';
import { Presentation } from '../../Presentation';
import { Overlay } from '../../Overlay';
import { pick, hit, transfer } from '../../operations';
import { tokens as siteTokens } from '../../Palette';
import { visualCss, blockVisualCss, portfolioCss, portfolioMediaCss, portfolioTextCss, portfolioCompositionCss, portfolioCompositionArtCss, portfolioCompositionInteractionCss, portfolioLayoutCss, portfolioTypographyCss, renderBlockHtml, safeHref } from '@openfolio/blocks';
import { designCompositionCss, designPresetCss, getTheme, themeVars } from '@openfolio/themes';
import { visualLayout, type PortfolioBlock } from '@openfolio/schema';
import { fieldValue, replaceFieldText, typographyVars } from '@openfolio/typography';
import { useStudio } from '../../store';
import { getImage } from '../../media';
import TextControls, { type TextRange } from '../text/TextControls';
import '../text/text.css';

function portfolioMode(mode: 'light' | 'dark' | 'system'): 'light' | 'dark' {
  return mode === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
}
function selectionRange(element: HTMLElement): TextRange | undefined {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (!element.contains(range.startContainer) || !element.contains(range.endContainer)) return;
  const before = document.createRange(); before.selectNodeContents(element); before.setEnd(range.startContainer, range.startOffset);
  const through = document.createRange(); through.selectNodeContents(element); through.setEnd(range.endContainer, range.endOffset);
  const start = before.toString().length, end = through.toString().length;
  return end > start ? { start, end } : undefined;
}

export default function Canvas({ openModal, focusMode, toggleFocus, onSelectBlock }: { openModal: (dialog: 'snapshots' | 'command') => void; focusMode: boolean; toggleFocus: () => void; onSelectBlock?: () => void }) {
  const studio = useStudio();
  const scroller = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<{ blockId: string; path: string; range: TextRange } | null>(null);
  const [available, setAvailable] = useState(0);
  const [frameHeight, setFrameHeight] = useState(0);
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  const [project, setProject] = useState<Record<string, unknown> | null>(null);
  const [popup, setPopup] = useState<{ blockId: string; path: string; range?: TextRange; x: number; y: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const width = studio.breakpoint === 'desktop' ? 1160 : studio.breakpoint === 'tablet' ? 768 : 390;
  const fitZoom = available > 0 ? Math.min(1.5, Math.max(.1, (available - 48) / width)) : .5;
  const zoom = manualZoom ?? fitZoom;
  const tokens = siteTokens(studio.document);
  const vars = { ...themeVars(tokens), ...typographyVars(studio.document, tokens.display, tokens.body) } as CSSProperties;
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>({});
  const assetIds = Object.keys(studio.document.assets).join('|');
  useEffect(() => { let active = true; const urls: Record<string, string> = {}; Promise.all(assetIds.split('|').filter(Boolean).map(async id => { const blob = await getImage(id); if (blob) urls[id] = URL.createObjectURL(blob); })).then(() => { if (active) setAssetUrls(urls); else Object.values(urls).forEach(URL.revokeObjectURL); }).catch(() => { if (active) setAssetUrls({}); }); return () => { active = false; Object.values(urls).forEach(URL.revokeObjectURL); }; }, [assetIds]);
  const visibleBlocks = studio.document.blocks.filter(block => block.visible && !block.responsive.hiddenOn.includes(studio.breakpoint));
  const seenTypes = new Set<string>();

  useEffect(() => {
    if (!popup) return;
    const close = (event: globalThis.PointerEvent) => { if (!(event.target as HTMLElement).closest('.text-popover')) setPopup(null); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setPopup(null); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape); };
  }, [popup]);
  useEffect(() => {
    const track = () => {
      const anchor = window.getSelection()?.anchorNode;
      const element = (anchor instanceof HTMLElement ? anchor : anchor?.parentElement)?.closest('[data-text-path]') as HTMLElement | null;
      const blockId = element?.closest('.canvas-block')?.getAttribute('data-block-id');
      const path = element?.getAttribute('data-text-path');
      const range = element && selectionRange(element);
      if (blockId && path && range) selectionRef.current = { blockId, path, range };
    };
    document.addEventListener('selectionchange', track);
    return () => document.removeEventListener('selectionchange', track);
  }, []);

  useLayoutEffect(() => {
    if (!scroller.current || !frame.current) return;
    const observer = new ResizeObserver(() => {
      setAvailable(scroller.current?.clientWidth ?? 0);
      setFrameHeight(frame.current?.offsetHeight ?? 0);
    });
    observer.observe(scroller.current);
    observer.observe(frame.current);
    setAvailable(scroller.current.clientWidth);
    setFrameHeight(frame.current.offsetHeight);
    return () => observer.disconnect();
  }, [studio.breakpoint]);

  const adjustZoom = (step: number) => setManualZoom(Math.min(1.5, Math.max(.25, Math.round((zoom + step) * 10) / 10)));
  const openProject = (target: EventTarget, block: PortfolioBlock) => {
    if (block.type !== 'projects') return;
    if ((target as HTMLElement).closest('a')) return;
    const card = (target as HTMLElement).closest('[data-project]');
    const items = block.content.items;
    if (card && Array.isArray(items)) setProject(items[Number(card.getAttribute('data-project'))] as Record<string, unknown>);
  };
  const select = (event: MouseEvent<HTMLElement>, block: PortfolioBlock) => { const target=event.target as HTMLElement;
    if(target.closest('a'))event.preventDefault();
    const layer=hit(block,target);
    pick(block,layer,event.shiftKey);
    if(!layer){onSelectBlock?.(); openProject(target,block)} };
  const startItemDrag = (event: DragEvent<HTMLElement>, block: PortfolioBlock) => {
    const target = event.target as HTMLElement;
    if (block.type !== 'composition' || !target.closest('.pf-item-grip') || block.locked) { event.preventDefault(); return; }
    const id = target.closest('[data-item-id]')?.getAttribute('data-item-id');
    if (!id) return;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/x-openfolio-composition', `${block.id}:${id}`);
  };
  const overItem = (event: DragEvent<HTMLElement>, block: PortfolioBlock) => {
    const target = (event.target as HTMLElement).closest('[data-item-id]');
    if (block.type !== 'composition' || block.locked || !event.dataTransfer.types.includes('application/x-openfolio-composition')) return;
    event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setDropTarget(target?.getAttribute('data-item-id')??null);
  };
  const dropItem = (event: DragEvent<HTMLElement>, block: PortfolioBlock) => {
    const targetId = (event.target as HTMLElement).closest('[data-item-id]')?.getAttribute('data-item-id');
    const [sourceBlockId, sourceItemId] = event.dataTransfer.getData('application/x-openfolio-composition').split(':');
    if (block.type === 'composition' && sourceItemId) { event.preventDefault(); const source=studio.document.blocks.find(t=>t.id===sourceBlockId); if(source) transfer(source,sourceItemId,block,targetId??undefined); }
    setDropTarget(null);
  };
  const openTextPopup = (element: HTMLElement, block: PortfolioBlock, x: number, y: number) => {
    if (block.locked) return;
    const path = element.getAttribute('data-text-path');
    if (!path || block.elements?.[hit(block,element)?.key??'']?.locked) return;
    const height = Math.min(640, window.innerHeight - 20);
    studio.setSelected(block.id); studio.setSelectedTextPath(path);
    const cached = selectionRef.current;
    const range = selectionRange(element) ?? (cached?.blockId === block.id && cached.path === path ? cached.range : undefined);
    setPopup({ blockId: block.id, path, range, x: Math.max(10, Math.min(x, window.innerWidth - 340)), y: Math.max(10, Math.min(y, window.innerHeight - height - 10)) });
  };
  const contextText = (event: MouseEvent<HTMLElement>, block: PortfolioBlock) => {
    const element = (event.target as HTMLElement).closest('[data-text-path]') as HTMLElement | null;
    if (!element || block.locked) { if(!block.locked){event.preventDefault();pick(block,hit(block,event.target as HTMLElement));onSelectBlock?.()} return; }
    event.preventDefault();
    const rect = element.getBoundingClientRect();
    openTextPopup(element, block, event.clientX || rect.left, event.clientY || rect.bottom);
  };
  const activateCard = (event: KeyboardEvent<HTMLElement>, block: PortfolioBlock) => {
    if ((event.target as HTMLElement).isContentEditable)return;
    if ((event.key === 'Enter' || event.key === ' ') && (event.target as HTMLElement).closest('[data-project]')) {
      event.preventDefault(); studio.setSelected(block.id); openProject(event.target, block);
    }
  };
  const startInlineEdit = (event: MouseEvent<HTMLElement>, block: PortfolioBlock) => {
    if (block.locked) return;
    const field = (event.target as HTMLElement).closest('[data-text-path]') as HTMLElement | null;
    if(!field && (event.target as HTMLElement).closest('[data-project]'))openProject(event.target,block);
    if (field && !block.elements?.[hit(block,field)?.key??'']?.locked) { field.contentEditable = 'true'; field.focus(); window.getSelection()?.selectAllChildren(field); }
  };
  const finishInlineEdit = (event: FocusEvent<HTMLElement>, block: PortfolioBlock) => {
    const field = event.target as HTMLElement;
    const key = field.getAttribute('data-text-path');
    if (!key || field.contentEditable !== 'true') return;
    field.contentEditable = 'false';
    const value = (field.textContent?.trim() || '').slice(0,block.type==='composition'&&key.startsWith('items.')?(key.endsWith('.title')?500:key.endsWith('.eyebrow')?160:5000):undefined);
    if (value !== fieldValue(block, key)) studio.updateBlock(block.id, old => replaceFieldText(old, key, value));
  };

  return <main className="canvas-area">
    <div className="canvas-toolbar">
      <div><span className="canvas-status-dot"/> LIVE CANVAS <span className="canvas-muted">/ {studio.breakpoint.toUpperCase()}</span></div>
      <div className="canvas-tools">
        <button onClick={() => adjustZoom(-.1)} aria-label="Zoom out"><ZoomOut size={15}/></button>
        <span>{Math.round(zoom * 100)}%</span>
        <button onClick={() => adjustZoom(.1)} aria-label="Zoom in"><ZoomIn size={15}/></button>
        <button className={manualZoom === null ? 'active' : ''} onClick={() => setManualZoom(null)} title="Fit portfolio width">Fit width</button>
        <span className="toolbar-divider"/>
        <button title="Format selected text" aria-label="Format selected text" onClick={() => { const block = studio.document.blocks.find(item => item.id === studio.selectedId); const element = block && studio.selectedTextPath ? [...document.querySelectorAll<HTMLElement>('[data-text-path]')].find(item => item.getAttribute('data-text-path') === studio.selectedTextPath && item.closest('.canvas-block')?.getAttribute('data-block-id') === block.id) : null; if (block && element) { const rect = element.getBoundingClientRect(); openTextPopup(element, block, rect.left, rect.bottom); } }}><Type size={15}/></button>
        <Presentation/><button className={focusMode ? 'active focus-button' : 'focus-button'} onClick={toggleFocus} title={focusMode ? 'Show editor panels' : 'Focus on portfolio'} aria-label={focusMode ? 'Show editor panels' : 'Focus on portfolio'}>{focusMode ? <Shrink size={15}/> : <Expand size={15}/>}<span>{focusMode ? 'Editor' : 'Focus'}</span></button>
      </div>
    </div>
    <div className="canvas-scroll" ref={scroller}>
      <div className="canvas-frame-slot" style={{ width: Math.ceil(width * zoom), height: Math.ceil(frameHeight * zoom) }}>
        <div className="canvas-frame" ref={frame} style={{ width, transform: `scale(${zoom})` }}>
          <style>{portfolioCss + portfolioMediaCss + portfolioTextCss + portfolioCompositionCss + portfolioCompositionArtCss + portfolioCompositionInteractionCss + blockVisualCss + portfolioLayoutCss + portfolioTypographyCss + designPresetCss + designCompositionCss + visualCss(studio.document, studio.breakpoint)}</style>
          <div className="pf-site" data-design={studio.previewDesign ?? studio.document.designPreset} style={vars}>
            <header className="pf-wrap pf-nav">
              <a className="pf-brand" href="#top">{studio.document.title.split('—')[0].trim()}<span>.</span></a>
              <nav className="pf-nav-links" aria-label="Portfolio navigation">{([['projects', 'WORK'], ['timeline', 'ABOUT'], ['contact', "LET'S TALK ↗"]] as const).filter(([type]) => visibleBlocks.some(block => block.type === type || (block.type === 'composition' && block.content.anchor === type))).map(([type, label]) => <a href={`#${type}`} key={type}>{label}</a>)}</nav>
            </header>
            <div id="top">{visibleBlocks.map(block => {
              const anchor = block.type === 'composition' && typeof block.content.anchor === 'string' ? block.content.anchor : block.type;
              const sectionId = seenTypes.has(anchor) ? `${anchor}-${block.id}` : anchor;
              seenTypes.add(anchor);
              const layout = visualLayout(block, studio.breakpoint);
              const blockStyle = {
                '--pf-duration': `${block.motion.duration}ms`, '--pf-delay': `${block.motion.delay}ms`,
                '--pf-accent': block.style.accent || undefined,
                '--pf-radius': block.style.radius === undefined ? undefined : `${block.style.radius}px`,
                '--pf-space': `${100 + layout.padding}px`, '--pf-gap': `${layout.gap}px`,
                '--pf-columns': layout.columns, '--pf-bento-span': layout.bentoSpan,
                '--pf-align': layout.align, '--pf-justify': layout.justify
              } as CSSProperties;
              return <section key={block.id} id={sectionId} data-block-id={block.id} className={`pf-block pf-${block.type} pf-visible canvas-block ${studio.selectedId === block.id ? 'is-selected' : ''}`}
                data-hover={block.motion.hover} data-surface={block.style.surface} data-effect={block.style.effect}
                style={blockStyle} onPointerDownCapture={event => { if (event.button === 0) selectionRef.current = null; }} onClick={event => select(event, block)} onContextMenu={event => contextText(event, block)} onKeyDown={event => activateCard(event, block)} onDragStart={event => startItemDrag(event, block)} onDragOver={event => overItem(event, block)} onDrop={event => dropItem(event, block)} onDragEnd={() => setDropTarget(null)}
                onDoubleClick={event => startInlineEdit(event, block)} onBlur={event => finishInlineEdit(event, block)}>
                <div className="canvas-block-label">{block.name} <span>✎</span></div>
                <div className="pf-wrap" dangerouslySetInnerHTML={{ __html: renderBlockHtml(block, id => assetUrls[id], true, studio.selectedId === block.id ? studio.selectedItemId : null, dropTarget) }}/>
              </section>;
            })}</div>
          </div>
        </div>
      </div>
    </div>
    <Overlay zoom={zoom} inspect={()=>onSelectBlock?.()} format={()=>document.querySelector<HTMLButtonElement>('.canvas-tools [title="Format selected text"]')?.click()}/>
    <div className="canvas-footer"><span role={studio.saveError ? 'alert' : undefined}><span className="save-dot"/>{studio.saveError ?? 'Changes save locally'}</span><div><button onClick={() => openModal('snapshots')}><History size={14}/> Snapshots</button><span>·</span><button onClick={() => openModal('command')}><Command size={14}/> Shortcuts</button></div></div>
    {project && <div className="modal-backdrop" onMouseDown={() => setProject(null)}><div className="modal-card" role="dialog" aria-modal="true" aria-label={`${String(project.title || 'Project')} case study`} onMouseDown={event => event.stopPropagation()}>
      <div className="modal-head"><div><span className="mini-label">CASE STUDY</span><h2>{String(project.title || 'Project')}</h2></div><button className="top-icon" aria-label="Close case study" onClick={() => setProject(null)}><X size={18}/></button></div>
      <div className="case-study">{typeof project.imageId === 'string' && assetUrls[project.imageId] && <img className="pf-case-image" src={assetUrls[project.imageId]} alt={String(project.imageAlt || '')}/>}<p>{String(project.description || '')}</p>{(['problem', 'approach', 'tradeoffs', 'outcome'] as const).map(key => project[key] ? <div key={key}><span className="mini-label">{key.toUpperCase()}</span><p>{String(project[key])}</p></div> : null)}
        <div className="case-links">{Boolean(project.url) && <a href={safeHref(project.url)} target="_blank" rel="noopener noreferrer">Live project ↗</a>}{Boolean(project.repository) && <a href={safeHref(project.repository)} target="_blank" rel="noopener noreferrer">Repository ↗</a>}</div>
      </div>
    </div></div>}
    {popup && <div className="text-popover" role="dialog" aria-label={popup.range ? 'Format selected text' : 'Format text'} style={{ left: popup.x, top: popup.y }}><div className="text-popover-head"><strong>{popup.range ? 'Selected text' : 'Text formatting'}</strong><button aria-label="Close text formatting" onClick={() => setPopup(null)}><X size={16}/></button></div><TextControls blockId={popup.blockId} path={popup.path} range={popup.range} compact/></div>}
  </main>;
}
