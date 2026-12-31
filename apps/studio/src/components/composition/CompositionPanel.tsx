import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2, UploadCloud } from 'lucide-react';
import { newCompositionItem, type CompositionItem, type CompositionKind, type PortfolioBlock } from '@openfolio/schema';
import { removeCollectionEntry } from '@openfolio/typography';
import { getImage, saveUploadedImage } from '../../media';
import { useStudio } from '../../store';
import './composition.css';

const kinds: { kind: CompositionKind; label: string }[] = [
  { kind: 'text', label: 'Text' }, { kind: 'image', label: 'Image' }, { kind: 'card', label: 'Card' },
  { kind: 'button', label: 'Button' }, { kind: 'badge', label: 'Badge' }, { kind: 'quote', label: 'Quote' },
  { kind: 'shape', label:'Shape' }, { kind: 'details', label: 'Expand' }, { kind: 'video', label: 'Video' }
];
const label = (item: CompositionItem) => item.title || item.eyebrow || item.body.slice(0, 28) || item.kind;

export default function CompositionPanel({ block }: { block: PortfolioBlock }) {
  const studio = useStudio();
  const items = block.content.items as CompositionItem[];
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const assetIds = Object.keys(studio.document.assets).join('|');
  const selected = items.find(item => item.id === studio.selectedItemId) ?? items[0];

  useEffect(() => {
    let active = true;
    const next: Record<string, string> = {};
    Promise.all(assetIds.split('|').filter(Boolean).map(async id => {
      const blob = await getImage(id);
      if (blob) next[id] = URL.createObjectURL(blob);
    })).then(() => { if (active) setUrls(next); else Object.values(next).forEach(URL.revokeObjectURL); }).catch(() => { if (active) setError('Images could not be loaded.'); });
    return () => { active = false; Object.values(next).forEach(URL.revokeObjectURL); };
  }, [assetIds]);

  const updateItem = (id: string, patch: Partial<CompositionItem>) => studio.updateBlock(block.id, current => ({ ...current, content: { ...current.content, items: (current.content.items as CompositionItem[]).map(item => item.id === id ? { ...item, ...patch } : item) } }));
  const addItem = (kind: CompositionKind) => {
    const item = newCompositionItem(kind);
    studio.updateBlock(block.id, current => ({ ...current, content: { ...current.content, items: [...(current.content.items as CompositionItem[]), item] } }));
    studio.setSelectedItemId(item.id);
  };
  const removeItem = (id: string) => {
    const index = items.findIndex(item => item.id === id);
    if (index < 0) return;
    studio.updateBlock(block.id, current => removeCollectionEntry(current, 'items', index));
    studio.setSelectedItemId(items[index + 1]?.id ?? items[index - 1]?.id ?? null);
  };
  const move = (id: string, direction: -1 | 1) => {
    const index = items.findIndex(item => item.id === id);
    const adjacent = items[index + direction];
    if (!adjacent) return;
    if (direction < 0) studio.reorderCompositionItem(block.id, id, adjacent.id);
    else studio.reorderCompositionItem(block.id, adjacent.id, id);
  };
  const startDrag = (event: DragEvent<HTMLElement>, id: string) => {
    setDragging(id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/x-openfolio-composition', `${block.id}:${id}`);
  };
  const drop = (event: DragEvent<HTMLElement>, targetId: string) => {
    event.preventDefault();
    const [sourceBlock, sourceId] = event.dataTransfer.getData('application/x-openfolio-composition').split(':');
    if (sourceBlock === block.id && sourceId) studio.reorderCompositionItem(block.id, sourceId, targetId);
    setDragging(null); setTarget(null);
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || !selected) return;
    setBusy(true); setError('');
    try {
      const asset = await saveUploadedImage(file);
      studio.commit(doc => ({ ...doc, assets: { ...doc.assets, [asset.id]: asset }, blocks: doc.blocks.map(current => current.id === block.id ? { ...current, content: { ...current.content, items: (current.content.items as CompositionItem[]).map(item => item.id === selected.id ? { ...item, assetId: asset.id, alt: asset.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), decorative: false } : item) } } : current) }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Image upload failed.'); }
    finally { setBusy(false); }
  };

  return <div className="composition-panel">
    <span className="sidebar-label">COMPOSE YOUR SECTION</span>
    <p className="inspector-note">Drag elements on the canvas or here to reorder them. Set each element’s width for desktop, tablet, and mobile.</p>
    <div className="compose-add">{kinds.map(({ kind, label: name }) => <button key={kind} type="button" onClick={() => addItem(kind)} disabled={items.length >= 60}><Plus size={13}/>{name}</button>)}</div>
    <div className="compose-outline" aria-label="Section elements">{items.map((item, index) => <div key={item.id} className={`compose-outline-item ${selected?.id === item.id ? 'selected' : ''} ${target === item.id ? 'drop-target' : ''}`} onDragOver={event => { if (dragging && dragging !== item.id) { event.preventDefault(); setTarget(item.id); } }} onDragLeave={() => setTarget(null)} onDrop={event => drop(event, item.id)}>
      <span className="compose-grip" draggable onDragStart={event => startDrag(event, item.id)} onDragEnd={() => { setDragging(null); setTarget(null); }} title={`Drag ${label(item)}`}><GripVertical size={15}/></span>
      <button type="button" className="compose-select" onClick={() => studio.setSelectedItemId(item.id)} aria-pressed={selected?.id === item.id}><small>{item.kind}</small><strong>{label(item)}</strong></button>
      <button type="button" title="Move up" aria-label={`Move ${label(item)} up`} disabled={index === 0} onClick={() => move(item.id, -1)}><ArrowUp size={13}/></button>
      <button type="button" title="Move down" aria-label={`Move ${label(item)} down`} disabled={index === items.length - 1} onClick={() => move(item.id, 1)}><ArrowDown size={13}/></button>
    </div>)}</div>
    {selected && <div className="compose-fields" key={selected.id}>
      <span className="sidebar-label">{selected.kind.toUpperCase()} PROPERTIES</span>
      {selected.kind==='shape'?<label className="field">Shape<select value={selected.title} onChange={event=>updateItem(selected.id,{title:event.target.value})}>{["circle","diamond","star","arrow","heart","spark"].map(key=><option key={key}>{key}</option>)}</select></label>:<>
      {selected.kind !== 'image' && selected.kind !== 'button' && <label className="field"><span>Eyebrow</span><input maxLength={160} value={selected.eyebrow} onChange={event => updateItem(selected.id, { eyebrow: event.target.value })}/></label>}
      {selected.kind !== 'image' && <label className="field"><span>{selected.kind === 'quote' ? 'Attribution' : selected.kind === 'button' ? 'Button label' : 'Title'}</span><input maxLength={500} value={selected.title} onChange={event => updateItem(selected.id, { title: event.target.value })}/></label>}
      {!['button', 'badge'].includes(selected.kind) && <label className="field"><span>{selected.kind === 'quote' ? 'Quote' : selected.kind === 'image' ? 'Caption' : 'Body'}</span><textarea maxLength={5000} rows={selected.kind === 'text' ? 5 : 3} value={selected.body} onChange={event => updateItem(selected.id, { body: event.target.value })}/></label>}
      {['card', 'button', 'video'].includes(selected.kind) && <label className="field"><span>{selected.kind === 'video' ? 'YouTube or Vimeo URL' : 'Destination URL or #section'}</span><input maxLength={2048} value={selected.url} placeholder="https://example.com" onChange={event => updateItem(selected.id, { url: event.target.value })}/></label>}
      {['card', 'image'].includes(selected.kind) && <div className="compose-media"><span className="sidebar-label">IMAGE</span>{selected.assetId && urls[selected.assetId] && <img src={urls[selected.assetId]} alt=""/>}<label className="media-upload"><UploadCloud size={15}/>{busy ? 'Saving…' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={busy} onChange={upload}/></label><label className="field"><span>Choose saved image</span><select value={selected.assetId ?? ''} onChange={event => updateItem(selected.id, { assetId: event.target.value || null })}><option value="">No image</option>{Object.values(studio.document.assets).map(asset => <option key={asset.id} value={asset.id}>{asset.name}</option>)}</select></label>{selected.assetId && <><label className="field"><span>Image description</span><input value={selected.alt} disabled={selected.decorative} onChange={event => updateItem(selected.id, { alt: event.target.value })}/></label><label className="check-row"><input type="checkbox" checked={selected.decorative} onChange={event => updateItem(selected.id, { decorative: event.target.checked })}/> Decorative image</label></>}</div>}
      {selected.kind === 'card' && !selected.assetId && <label className="check-row"><input type="checkbox" checked={selected.art} onChange={event => updateItem(selected.id, { art: event.target.checked })}/> Show abstract project artwork</label>}
      </>}<label className="field"><span>Surface</span><select value={selected.tone} onChange={event => updateItem(selected.id, { tone: event.target.value as CompositionItem['tone'] })}><option value="plain">Plain</option><option value="card">Card</option><option value="accent">Accent</option><option value="terminal">Terminal</option></select></label>
      <div className="compose-widths"><span className="sidebar-label">WIDTH / 12 COLUMNS</span>{(['span', 'tabletSpan', 'mobileSpan'] as const).map((key, index) => <label className="field" key={key}><span>{['Desktop', 'Tablet', 'Mobile'][index]}</span><select value={selected[key]} onChange={event => updateItem(selected.id, { [key]: Number(event.target.value) })}>{Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} / 12</option>)}</select></label>)}</div>
      <button className="danger-link" onClick={() => removeItem(selected.id)}><Trash2 size={14}/> Remove element</button>
    </div>}
    {error && <p className="error-message" role="alert">{error}</p>}
  </div>;
}
