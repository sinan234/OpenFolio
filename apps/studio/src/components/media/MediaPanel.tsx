import { useEffect, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import type { PortfolioBlock } from '@openfolio/schema';
import { getImage, saveUploadedImage } from '../../media';
import { useStudio } from '../../store';
import './media.css';

type Asset = ReturnType<typeof useStudio.getState>['document']['assets'][string];
const suggestedAlt = (name: string) => name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Portfolio image';

export default function MediaPanel({ block }: { block: PortfolioBlock }) {
  const studio = useStudio();
  const assets = Object.values(studio.document.assets);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const ids = assets.map(asset => asset.id).join('|');
  useEffect(() => { let active = true; const next: Record<string, string> = {}; Promise.all(ids.split('|').filter(Boolean).map(async id => { const blob = await getImage(id); if (blob) next[id] = URL.createObjectURL(blob); })).then(() => { if (active) setUrls(next); else Object.values(next).forEach(URL.revokeObjectURL); }).catch(() => { if (active) setError('Could not load saved images.'); }); return () => { active = false; Object.values(next).forEach(URL.revokeObjectURL); }; }, [ids]);
  const updateBlock = (change: (current: PortfolioBlock) => PortfolioBlock) => studio.updateBlock(block.id, change);
  const updateMedia = (change: Partial<PortfolioBlock['media']>) => updateBlock(current => ({ ...current, media: { ...current.media, ...change } }));
  const galleryItems = block.type === 'gallery' && Array.isArray(block.content.items) ? block.content.items as Record<string, unknown>[] : [];
  const projectItems = block.type === 'projects' && Array.isArray(block.content.items) ? block.content.items as Record<string, unknown>[] : [];
  const setItem = (index: number, change: Record<string, unknown>) => updateBlock(current => { const items = [...(current.content.items as Record<string, unknown>[])]; items[index] = { ...items[index], ...change }; return { ...current, content: { ...current.content, items } }; });
  const setAsset = (asset: Asset, target: 'section' | 'gallery' | 'project', index?: number) => {
    if (target === 'section') updateMedia({ assetId: asset.id, alt: suggestedAlt(asset.name), decorative: false });
    else if (target === 'gallery' && index === undefined) updateBlock(current => ({ ...current, content: { ...current.content, items: [...(Array.isArray(current.content.items) ? current.content.items : []), { assetId: asset.id, alt: suggestedAlt(asset.name), caption: '', decorative: false }] } }));
    else if (index !== undefined) setItem(index, target === 'project' ? { imageId: asset.id, imageAlt: suggestedAlt(asset.name) } : { assetId: asset.id, alt: suggestedAlt(asset.name) });
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>, target: 'section' | 'gallery' | 'project', index?: number) => {
    const file = event.target.files?.[0]; event.target.value = ''; if (!file) return;
    setBusy(true); setError('');
    try {
      const asset = await saveUploadedImage(file);
      studio.commit(doc => ({ ...doc, assets: { ...doc.assets, [asset.id]: asset }, blocks: doc.blocks.map(current => {
        if (current.id !== block.id) return current;
        if (target === 'section') return { ...current, media: { ...current.media, assetId: asset.id, alt: suggestedAlt(asset.name), decorative: false } };
        const items = [...(Array.isArray(current.content.items) ? current.content.items as Record<string, unknown>[] : [])];
        if (target === 'gallery' && index === undefined) items.push({ assetId: asset.id, alt: suggestedAlt(asset.name), caption: '', decorative: false });
        else if (index !== undefined) items[index] = { ...items[index], ...(target === 'project' ? { imageId: asset.id, imageAlt: suggestedAlt(asset.name) } : { assetId: asset.id, alt: suggestedAlt(asset.name) }) };
        return { ...current, content: { ...current.content, items } };
      }) }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Image upload failed.'); }
    finally { setBusy(false); }
  };
  const picker = (target: 'section' | 'gallery' | 'project', index?: number) => <><label className="media-upload"><UploadCloud size={16}/>{busy ? 'Saving image…' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={busy} onChange={event => upload(event, target, index)}/></label>{assets.length > 0 && <details className="media-library"><summary>Choose from media library ({assets.length})</summary><div className="media-library-grid">{assets.map(asset => <button key={asset.id} type="button" onClick={() => setAsset(asset, target, index)} title={asset.name}>{urls[asset.id] ? <img src={urls[asset.id]} alt=""/> : <span>▧</span>}<small>{asset.name}</small></button>)}</div></details>}</>;
  return <div className="inspector-section media-panel"><span className="sidebar-label">SECTION IMAGE</span><p className="media-help">Add an image to this layer. You can reuse uploaded images in other sections.</p>{block.media.assetId && urls[block.media.assetId] && <img className="media-current" src={urls[block.media.assetId]} alt=""/>}{picker('section')}{block.media.assetId && <><label className="field"><span>Image description</span><input value={block.media.alt} disabled={block.media.decorative} onChange={event => updateMedia({ alt: event.target.value })}/></label><label className="check-row"><input type="checkbox" checked={block.media.decorative} onChange={event => updateMedia({ decorative: event.target.checked })}/> Decorative image</label><label className="field"><span>Placement</span><select value={block.media.placement} onChange={event => updateMedia({ placement: event.target.value as PortfolioBlock['media']['placement'] })}><option value="beside">Beside content</option><option value="above">Above content</option><option value="background">Background</option></select></label><label className="field"><span>Fit</span><select value={block.media.fit} onChange={event => updateMedia({ fit: event.target.value as PortfolioBlock['media']['fit'] })}><option value="cover">Fill area</option><option value="contain">Show full image</option></select></label><label className="field"><span>Horizontal focus: {block.media.focalX}%</span><input type="range" min="0" max="100" value={block.media.focalX} onChange={event => updateMedia({ focalX: Number(event.target.value) })}/></label><label className="field"><span>Vertical focus: {block.media.focalY}%</span><input type="range" min="0" max="100" value={block.media.focalY} onChange={event => updateMedia({ focalY: Number(event.target.value) })}/></label><button className="media-remove" onClick={() => updateMedia({ assetId: null })}><Trash2 size={14}/> Remove from section</button></>}
    {block.type === 'gallery' && <div className="media-items"><span className="sidebar-label">GALLERY FRAMES</span>{galleryItems.map((item, index) => <div className="media-item" key={index}>{typeof item.assetId === 'string' && urls[item.assetId] && <img src={urls[item.assetId]} alt=""/>}<strong>Frame {index + 1}</strong><label className="field"><span>Description</span><input value={String(item.alt ?? '')} disabled={Boolean(item.decorative)} onChange={event => setItem(index, { alt: event.target.value })}/></label><label className="field"><span>Caption</span><input value={String(item.caption ?? '')} onChange={event => setItem(index, { caption: event.target.value })}/></label><label className="check-row"><input type="checkbox" checked={Boolean(item.decorative)} onChange={event => setItem(index, { decorative: event.target.checked })}/> Decorative</label>{picker('gallery', index)}<button className="media-remove" onClick={() => updateBlock(current => ({ ...current, content: { ...current.content, items: (current.content.items as unknown[]).filter((_, i) => i !== index) } }))}><Trash2 size={14}/> Remove frame</button></div>)}<label className="media-upload"><ImagePlus size={16}/> Add gallery image<input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" disabled={busy} onChange={event => upload(event, 'gallery')}/></label>{assets.length > 0 && picker('gallery')}</div>}
    {block.type === 'projects' && <div className="media-items"><span className="sidebar-label">PROJECT COVERS</span>{projectItems.map((item, index) => <div className="media-item" key={index}><strong>{String(item.title || `Project ${index + 1}`)}</strong>{typeof item.imageId === 'string' && urls[item.imageId] && <img src={urls[item.imageId]} alt=""/>}{picker('project', index)}{Boolean(item.imageId) && <><label className="field"><span>Image description</span><input value={String(item.imageAlt ?? '')} onChange={event => setItem(index, { imageAlt: event.target.value })}/></label><button className="media-remove" onClick={() => setItem(index, { imageId: '', imageAlt: '' })}><Trash2 size={14}/> Remove cover</button></>}</div>)}</div>}
    {error && <p className="error-message" role="alert">{error}</p>}
  </div>;
}
