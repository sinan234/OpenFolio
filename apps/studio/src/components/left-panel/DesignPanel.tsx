import { Palette as SitePalette, tokens as siteTokens } from '../../Palette';
import { useEffect, useState } from 'react';
import { BookmarkPlus, Check, Trash2 } from 'lucide-react';
import { designPresets, getTheme } from '@openfolio/themes';
import { fontChoices } from '@openfolio/typography';
import type { PortfolioDocument } from '@openfolio/schema';
import { useStudio } from '../../store';
import { auditCanvasReadability } from './readability';

export default function DesignPanel() {
  const studio = useStudio();
  const [brandName, setBrandName] = useState('');
  const [audit, setAudit] = useState<string[] | null>(null);
  const [scaleDraft, setScaleDraft] = useState(String(studio.document.typography.scale));
  useEffect(() => setScaleDraft(String(studio.document.typography.scale)), [studio.document.typography.scale]);
  useEffect(() => () => useStudio.getState().setPreviewDesign(null), []);
  const tokens = siteTokens(studio.document);
  const setTypography = (patch: Partial<PortfolioDocument['typography']>) => studio.commit(doc => ({ ...doc, typography: { ...doc.typography, ...patch } }));
  const saveScale = () => { const value = Number(scaleDraft); if (Number.isFinite(value) && value >= .75 && value <= 1.5 && value !== studio.document.typography.scale) setTypography({ scale: value }); else setScaleDraft(String(studio.document.typography.scale)); };
  return <div className="panel-scroll design-panel">
    <SitePalette/>
    <span className="sidebar-label">COMPLETE DESIGNS</span>
    <p className="design-intro">Preview a design, then select it. Your content stays in place.</p>
    <div className="design-list">{designPresets.map(preset => <button type="button" key={preset.id} className={`design-card ${studio.document.designPreset === preset.id ? 'selected' : ''}`} onMouseEnter={() => studio.setPreviewDesign(preset.id)} onMouseLeave={() => studio.setPreviewDesign(null)} onFocus={() => studio.setPreviewDesign(preset.id)} onBlur={() => studio.setPreviewDesign(null)} onClick={() => { studio.commit(doc => ({ ...doc, designPreset: preset.id })); studio.setPreviewDesign(null); }}>
      <span className={`design-thumbnail design-thumbnail-${preset.id}`} style={{ background: tokens.background, color: tokens.foreground, borderColor: tokens.border }}><i style={{ background: tokens.accent }}/><b>Portfolio</b><em/><em/><small/></span>
      <span className="design-card-copy"><strong>{preset.name}</strong><small>{preset.description}</small></span>{studio.document.designPreset === preset.id && <Check size={15}/>}
    </button>)}</div>
    <span className="sidebar-label">GLOBAL TYPOGRAPHY</span>
    <label className="field"><span>Display font</span><select value={studio.document.typography.displayFont} onChange={event => setTypography({ displayFont: event.target.value as PortfolioDocument['typography']['displayFont'] })}>{fontChoices.map(font => <option value={font.id} key={font.id}>{font.name}</option>)}</select></label>
    <label className="field"><span>Body font</span><select value={studio.document.typography.bodyFont} onChange={event => setTypography({ bodyFont: event.target.value as PortfolioDocument['typography']['bodyFont'] })}>{fontChoices.map(font => <option value={font.id} key={font.id}>{font.name}</option>)}</select></label>
    <label className="field"><span>Type scale · 0.75–1.5</span><input type="number" min="0.75" max="1.5" step="0.05" value={scaleDraft} onChange={event => setScaleDraft(event.target.value)} onBlur={saveScale} onKeyDown={event => { if (event.key === 'Enter') { event.currentTarget.blur(); } }}/></label>
    <span className="sidebar-label">SAVED BRAND STYLES</span>
    <div className="brand-save"><input aria-label="Brand style name" placeholder="Name this style" value={brandName} onChange={event => setBrandName(event.target.value)}/><button title="Save current style" aria-label="Save current style" onClick={() => { studio.saveBrand(brandName); setBrandName(''); }}><BookmarkPlus size={16}/></button></div>
    <div className="brand-list">{studio.savedBrands.map(brand => <div key={brand.id} className="brand-item"><button onClick={() => studio.applyBrand(brand.id)} title={`Apply ${brand.name}`}>{brand.name}<small>{brand.designPreset} · {getTheme(brand.theme).name}</small></button><button title={`Delete ${brand.name}`} aria-label={`Delete ${brand.name}`} onClick={() => studio.deleteBrand(brand.id)}><Trash2 size={14}/></button></div>)}{studio.savedBrands.length === 0 && <p className="design-intro">Save a design, theme, and font combination to reuse it later.</p>}</div>
    <span className="sidebar-label">READABILITY CHECK</span>
    <p className="design-intro">Check text contrast and horizontal clipping in the live preview. Results are a guide for solid backgrounds.</p>
    <div className="audit-actions"><button onClick={() => setAudit(auditCanvasReadability())}>Check current</button><button onClick={() => { studio.setBreakpoint('mobile'); setTimeout(() => setAudit(auditCanvasReadability()), 120); }}>Check mobile</button></div>
    {audit && <ul className="audit-results" aria-live="polite">{audit.map((message, index) => <li key={index}>{message}</li>)}</ul>}
  </div>;
}
