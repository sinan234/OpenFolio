import type { PortfolioBlock, PortfolioDocument } from '@openfolio/schema';

export type TextStyle = NonNullable<PortfolioBlock['text'][string]>['style'];
export type TextMark = NonNullable<PortfolioBlock['text'][string]>['marks'][number];
export type FontId = NonNullable<TextStyle['font']>;

export const fontChoices: { id: FontId; name: string; stack: string }[] = [
  { id: 'theme', name: 'Design default', stack: 'inherit' },
  { id: 'inter', name: 'Inter', stack: 'Inter, Arial, sans-serif' },
  { id: 'georgia', name: 'Georgia', stack: 'Georgia, serif' },
  { id: 'arial', name: 'Arial', stack: 'Arial, sans-serif' },
  { id: 'mono', name: 'Monospace', stack: 'Consolas, monospace' },
  { id: 'trebuchet', name: 'Trebuchet', stack: '"Trebuchet MS", Arial, sans-serif' }
];
export const fontStack = (id: FontId | undefined, fallback: string) => id && id !== 'theme' ? fontChoices.find(font => font.id === id)?.stack ?? fallback : fallback;

export function styleDeclarations(style: TextStyle): Record<string, string> {
  const css: Record<string, string> = {};
  if (style.font && style.font !== 'theme') css['font-family'] = fontStack(style.font, 'inherit');
  if (style.size !== undefined) css['font-size'] = `${style.size}px`;
  if (style.weight !== undefined) css['font-weight'] = String(style.weight);
  if (style.color) css.color = style.color;
  if (style.lineHeight !== undefined) css['line-height'] = String(style.lineHeight);
  if (style.letterSpacing !== undefined) css['letter-spacing'] = `${style.letterSpacing}px`;
  if (style.align) css['text-align'] = style.align;
  if (style.italic !== undefined) css['font-style'] = style.italic ? 'italic' : 'normal';
  if (style.highlight) css['background-color'] = style.highlight;
  return css;
}

export function textSegments(value: unknown, marks: TextMark[] = []): { text: string; style: TextStyle }[] {
  const source = String(value ?? '');
  if (!source) return [{ text: '', style: {} }];
  const boundaries = new Set([0, source.length]);
  const valid = marks.filter(mark => mark.start >= 0 && mark.end <= source.length && mark.start < mark.end);
  for (const mark of valid) { boundaries.add(mark.start); boundaries.add(mark.end); }
  const points = [...boundaries].sort((a, b) => a - b);
  return points.slice(0, -1).map((start, index) => {
    const end = points[index + 1];
    return { text: source.slice(start, end), style: Object.assign({}, ...valid.filter(mark => mark.start <= start && mark.end >= end).map(mark => mark.style)) as TextStyle };
  });
}

export function fieldValue(block: PortfolioBlock, path: string): string {
  if (!/^[A-Za-z][A-Za-z0-9]*(?:\.(?:[A-Za-z][A-Za-z0-9]*|\d+))*$/.test(path)) return '';
  let current: unknown = block.content;
  for (const key of path.split('.')) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype' || !current || typeof current !== 'object') return '';
    current = (current as Record<string, unknown>)[key];
  }
  return String(current ?? '');
}

export function rebaseMarks(oldText: string, newText: string, marks: TextMark[]): TextMark[] {
  if (oldText === newText) return marks;
  let prefix = 0;
  while (prefix < oldText.length && prefix < newText.length && oldText[prefix] === newText[prefix]) prefix++;
  let suffix = 0;
  while (suffix < oldText.length - prefix && suffix < newText.length - prefix && oldText[oldText.length - 1 - suffix] === newText[newText.length - 1 - suffix]) suffix++;
  const oldEnd = oldText.length - suffix;
  const delta = newText.length - oldText.length;
  return marks.map(mark => {
    if (mark.end <= prefix) return mark;
    if (mark.start >= oldEnd) return { ...mark, start: mark.start + delta, end: mark.end + delta };
    const start = Math.min(mark.start, prefix);
    const end = Math.max(prefix, mark.end + delta);
    return { ...mark, start, end };
  }).filter(mark => mark.end > mark.start && mark.end <= newText.length);
}

export function replaceFieldText(block: PortfolioBlock, path: string, value: string): PortfolioBlock {
  const oldText = fieldValue(block, path);
  const keys = path.split('.');
  const content = structuredClone(block.content);
  let parent: Record<string, unknown> | unknown[] = content;
  for (const key of keys.slice(0, -1)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype' || !parent || typeof parent !== 'object') return block;
    parent = (parent as Record<string, Record<string, unknown> | unknown[]>)[key];
  }
  const last = keys.at(-1)!;
  if (!parent || typeof parent !== 'object' || !(last in parent) || typeof (parent as Record<string, unknown>)[last] !== 'string') return block;
  (parent as Record<string, unknown>)[last] = value;
  const current = block.text[path];
  return { ...block, content, text: current ? { ...block.text, [path]: { ...current, marks: rebaseMarks(oldText, value, current.marks) } } : block.text };
}

export function setElementStyle(block: PortfolioBlock, path: string, patch: Partial<TextStyle> | null): PortfolioBlock {
  const current = block.text[path] ?? { style: {}, marks: [] };
  const style = patch === null ? {} : { ...current.style, ...patch };
  return { ...block, text: { ...block.text, [path]: { ...current, style } } };
}

export function setRangeStyle(block: PortfolioBlock, path: string, start: number, end: number, patch: Partial<TextStyle>): PortfolioBlock {
  const length = fieldValue(block, path).length;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > length || end <= start) return block;
  const current = block.text[path] ?? { style: {}, marks: [] };
  const marks = [...current.marks];
  const last = marks.at(-1);
  if (last?.start === start && last.end === end) marks[marks.length - 1] = { ...last, style: { ...last.style, ...patch } };
  else marks.push({ start, end, style: patch });
  return { ...block, text: { ...block.text, [path]: { ...current, marks: marks.slice(-200) } } };
}

export function clearRangeStyle(block: PortfolioBlock, path: string, start: number, end: number): PortfolioBlock {
  const current = block.text[path];
  if (!current) return block;
  const marks = current.marks.flatMap(mark => {
    if (mark.end <= start || mark.start >= end) return [mark];
    const parts: TextMark[] = [];
    if (mark.start < start) parts.push({ ...mark, end: start });
    if (mark.end > end) parts.push({ ...mark, start: end });
    return parts;
  });
  return { ...block, text: { ...block.text, [path]: { ...current, marks: marks.slice(-200) } } };
}

export function editableTextPaths(block: PortfolioBlock): { path: string; label: string }[] {
  const paths: { path: string; label: string }[] = [];
  for (const key of ['eyebrow', 'title', 'role', 'bio', 'body', 'caption']) if (typeof block.content[key] === 'string') paths.push({ path: key, label: key[0].toUpperCase() + key.slice(1) });
  if (block.type === 'stats' || block.type === 'projects' || block.type === 'timeline') {
    const items = Array.isArray(block.content.items) ? block.content.items as Record<string, unknown>[] : [];
    const keys = block.type === 'stats' ? ['value', 'label'] : block.type === 'projects' ? ['category', 'title', 'description'] : ['period', 'role', 'organization', 'description'];
    items.forEach((item, index) => keys.forEach(key => { if (typeof item[key] === 'string') paths.push({ path: `items.${index}.${key}`, label: `${block.type === 'projects' ? String(item.title || `Project ${index + 1}`) : `Item ${index + 1}`} · ${key}` }); }));
  }
  if (block.type === 'skills') {
    const groups = Array.isArray(block.content.groups) ? block.content.groups as Record<string, unknown>[] : [];
    groups.forEach((group, index) => { if (typeof group.name === 'string') paths.push({ path: `groups.${index}.name`, label: `Group ${index + 1} · name` }); });
  }
  if (block.type === 'composition') {
    const items = Array.isArray(block.content.items) ? block.content.items as Record<string, unknown>[] : [];
    items.forEach((item, index) => ['eyebrow', 'title', 'body'].forEach(key => {
      if (typeof item[key] === 'string' && item[key]) paths.push({ path: `items.${index}.${key}`, label: `${String(item.kind || 'Element')} ${index + 1} · ${key}` });
    }));
  }
  return paths;
}

export function removeCollectionEntry(block: PortfolioBlock, collection: 'items' | 'groups' | 'links', index: number): PortfolioBlock {
  const current = block.content[collection];
  if (!Array.isArray(current) || index < 0 || index >= current.length) return block;
  const items = [...current]; items.splice(index, 1);
  const text: PortfolioBlock['text'] = {};
  for (const [path, value] of Object.entries(block.text)) {
    const match = path.match(new RegExp(`^${collection}\\.(\\d+)\\.(.+)$`));
    if (!match) { text[path] = value; continue; }
    const itemIndex = Number(match[1]);
    if (itemIndex < index) text[path] = value;
    if (itemIndex > index) text[`${collection}.${itemIndex - 1}.${match[2]}`] = value;
  }
  const elements: PortfolioBlock['elements'] = {};
  for (const [key,value] of Object.entries(block.elements ?? {})) {
    const [prefix, idx, ...tail] = key.split('.');
    if(block.type==='composition' && prefix==='item-'+current[index].id)continue;
    if(prefix!==collection || Number(idx)<index) elements[key]=value;
    else if(Number(idx)>index) elements[[prefix,Number(idx)-1,...tail].join('.')]=value;
  }
  return { ...block, elements, content: { ...block.content, [collection]: items }, text };
}

export function typographyVars(doc: PortfolioDocument, themeDisplay: string, themeBody: string): Record<string, string> {
  return { '--pf-display': fontStack(doc.typography.displayFont, themeDisplay), '--pf-body': fontStack(doc.typography.bodyFont, themeBody), '--pf-type-scale': String(doc.typography.scale) };
}
