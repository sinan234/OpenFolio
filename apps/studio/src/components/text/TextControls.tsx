import { useEffect, useState } from 'react';
import { Bold, Italic, Link2, RotateCcw } from 'lucide-react';
import { safeHref } from '@openfolio/blocks';
import { contrastRatio, getTheme } from '@openfolio/themes';
import { clearRangeStyle, editableTextPaths, fontChoices, setElementStyle, setRangeStyle, textSegments, type TextStyle } from '@openfolio/typography';
import { useStudio } from '../../store';

export type TextRange = { start: number; end: number };

export default function TextControls({ blockId, path, range, selectPath, compact = false }: { blockId: string; path: string; range?: TextRange; selectPath?: (path: string) => void; compact?: boolean }) {
  const studio = useStudio();
  const block = studio.document.blocks.find(item => item.id === blockId);
  const [linkDraft, setLinkDraft] = useState('');
  const [linkError, setLinkError] = useState(false);
  const field = block?.text[path];
  const source = block && path.split('.').reduce<unknown>((value, key) => value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined, block.content);
  const segment = range && field ? textSegments(source, field.marks).find((part, index, all) => {
    const offset = all.slice(0, index).reduce((sum, item) => sum + item.text.length, 0);
    return range.start >= offset && range.start < offset + part.text.length;
  }) : undefined;
  const style: TextStyle = range ? segment?.style ?? {} : field?.style ?? {};
  const tokens = getTheme(studio.document.theme)[studio.document.colorMode === 'light' ? 'light' : 'dark'];
  const baseColor = block?.type === 'contact' ? tokens.accentText : tokens.foreground;
  const background = block?.type === 'contact' ? tokens.accent : tokens.background;
  const color = style.color ?? baseColor;
  const contrast = contrastRatio(color, background);
  useEffect(() => { setLinkDraft(style.link ?? ''); setLinkError(false); }, [blockId, path, range?.start, range?.end]);
  if (!block) return null;
  const update = (patch: Partial<TextStyle>) => studio.updateBlock(blockId, current => range ? setRangeStyle(current, path, range.start, range.end, patch) : setElementStyle(current, path, patch));
  const updateNumber = (key: 'size' | 'weight' | 'lineHeight' | 'letterSpacing', raw: string, min: number, max: number) => {
    if (raw === '') { if (!range) update({ [key]: undefined }); return; }
    const value = Number(raw);
    if (Number.isFinite(value) && value >= min && value <= max) update({ [key]: value });
  };
  const saveLink = () => {
    if (!range) return;
    const value = linkDraft.trim();
    if (value && safeHref(value) === '#') { setLinkError(true); return; }
    update({ link: value }); setLinkError(false);
  };
  return <fieldset className={`text-controls ${compact ? 'compact' : ''}`} disabled={block.locked}>
    {selectPath && <label className="field"><span>Text element</span><select value={path} onChange={event => selectPath(event.target.value)}>{editableTextPaths(block).map(item => <option value={item.path} key={item.path}>{item.label}</option>)}</select></label>}
    <div className="text-controls-grid">
      <label className="field"><span>Font</span><select value={style.font ?? 'theme'} onChange={event => update({ font: event.target.value as TextStyle['font'] })}>{fontChoices.map(font => <option key={font.id} value={font.id}>{font.name}</option>)}</select></label>
      <label className="field"><span>Size (px)</span><input type="number" min="8" max="160" placeholder="Default" value={style.size ?? ''} onChange={event => updateNumber('size', event.target.value, 8, 160)}/></label>
    </div>
    <div className="text-controls-grid">
      <label className="field"><span>Weight</span><select value={style.weight ?? ''} onChange={event => updateNumber('weight', event.target.value, 300, 900)}><option value="">Default</option>{[300, 400, 500, 600, 700, 800, 900].map(weight => <option key={weight} value={weight}>{weight}</option>)}</select></label>
      <label className="field"><span>Text color</span><input type="color" value={color} onChange={event => update({ color: event.target.value })}/></label>
    </div>
    <div className="text-toggle-row">
      <button type="button" className={style.weight && style.weight >= 700 ? 'active' : ''} aria-label="Bold" title="Bold" onClick={() => update({ weight: style.weight && style.weight >= 700 ? 400 : 700 })}><Bold size={16}/></button>
      <button type="button" className={style.italic ? 'active' : ''} aria-label="Italic" title="Italic" onClick={() => update({ italic: !style.italic })}><Italic size={16}/></button>
      {!range && <button type="button" aria-label="Reset text style" title="Reset text style" onClick={() => studio.updateBlock(blockId, current => setElementStyle(current, path, null))}><RotateCcw size={16}/></button>}
      {range && <button type="button" aria-label="Clear selected formatting" title="Clear selected formatting" onClick={() => studio.updateBlock(blockId, current => clearRangeStyle(current, path, range.start, range.end))}><RotateCcw size={16}/></button>}
    </div>
    <div className="text-controls-grid">
      <label className="field"><span>Line height</span><input type="number" min="0.8" max="3" step="0.1" placeholder="Default" value={style.lineHeight ?? ''} onChange={event => updateNumber('lineHeight', event.target.value, .8, 3)}/></label>
      <label className="field"><span>Letter spacing</span><input type="number" min="-5" max="20" step="0.1" placeholder="Default" value={style.letterSpacing ?? ''} onChange={event => updateNumber('letterSpacing', event.target.value, -5, 20)}/></label>
    </div>
    {!range && <label className="field"><span>Alignment</span><select value={style.align ?? ''} onChange={event => update({ align: event.target.value as TextStyle['align'] || undefined })}><option value="">Default</option><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>}
    {range && <><div className="text-controls-grid"><label className="field"><span>Highlight</span><input type="color" value={style.highlight ?? '#fff3a6'} onChange={event => update({ highlight: event.target.value })}/></label><label className="field"><span>Link</span><div className="text-link-input"><Link2 size={14}/><input value={linkDraft} placeholder="https://…" onChange={event => setLinkDraft(event.target.value)} onBlur={saveLink} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); saveLink(); } }}/></div></label></div>{linkError && <p className="text-control-warning">Use an http, https, mailto, or page link.</p>}</>}
    <p className={`text-contrast ${contrast < 4.5 ? 'warning' : ''}`}>{contrast.toFixed(1)}:1 contrast against the section background {contrast < 4.5 ? '· Improve readability' : '· Readable'}</p>
  </fieldset>;
}
