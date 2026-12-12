type Rgb = { r: number; g: number; b: number; a: number };
const parseColor = (value: string): Rgb | null => {
  const parts = value.match(/[\d.]+/g)?.map(Number);
  return parts && parts.length >= 3 ? { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 } : null;
};
const over = (top: Rgb, bottom: Rgb): Rgb => ({ r: top.r * top.a + bottom.r * (1 - top.a), g: top.g * top.a + bottom.g * (1 - top.a), b: top.b * top.a + bottom.b * (1 - top.a), a: 1 });
const luminance = (color: Rgb) => {
  const linear = [color.r, color.g, color.b].map(channel => { const value = channel / 255; return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; });
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
};
const contrast = (a: Rgb, b: Rgb) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const backgroundOf = (element: HTMLElement, site: HTMLElement): Rgb => {
  const layers: Rgb[] = [];
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    const color = parseColor(getComputedStyle(node).backgroundColor);
    if (color && color.a > 0) layers.push(color);
    if (node === site) break;
  }
  return layers.reverse().reduce((base, layer) => over(layer, base), { r: 255, g: 255, b: 255, a: 1 });
};

export function auditCanvasReadability(): string[] {
  const site = document.querySelector<HTMLElement>('.canvas-frame .pf-site');
  if (!site) return ['The canvas is unavailable.'];
  const messages: string[] = [];
  const siteRect = site.getBoundingClientRect();
  const elements = [...site.querySelectorAll<HTMLElement>('[data-text-path], [data-text-path] span[style]')];
  for (const element of elements) {
    const style = getComputedStyle(element);
    const fg = parseColor(style.color);
    const bg = backgroundOf(element, site);
    const size = Number.parseFloat(style.fontSize);
    const weight = Number.parseInt(style.fontWeight, 10) || 400;
    const required = size >= 24 || (size >= 18.66 && weight >= 700) ? 3 : 4.5;
    const name = `${element.closest('.pf-block')?.id ?? 'Page'} · ${element.closest<HTMLElement>('[data-text-path]')?.dataset.textPath}`;
    if (fg && contrast(over(fg, bg), bg) < required) messages.push(`${name}: low contrast (${contrast(over(fg, bg), bg).toFixed(1)}:1).`);
    const rect = element.getBoundingClientRect();
    if (element.scrollWidth > element.clientWidth + 2 && (style.overflowX === 'hidden' || style.overflowX === 'clip')) messages.push(`${name}: text is clipped.`);
    else if (rect.left < siteRect.left - 2 || rect.right > siteRect.right + 2) messages.push(`${name}: text extends beyond the page.`);
    if (messages.length >= 12) break;
  }
  if (site.scrollWidth > site.clientWidth + 2) messages.push('The portfolio has horizontal overflow.');
  return messages.length ? messages : ['No contrast or clipping issues found in the current preview.'];
}
