import { z } from 'zod';

export const breakpointSchema = z.enum(['desktop', 'tablet', 'mobile']);
export type Breakpoint = z.infer<typeof breakpointSchema>;
export const layoutSchema = z.object({ mode: z.enum(['stack', 'grid', 'bento']).default('stack'), columns: z.number().int().min(1).max(6).default(1), gap: z.number().min(0).max(96).default(24), padding: z.number().min(0).max(160).default(0), align: z.enum(['start', 'center', 'end']).default('start') });
export const motionSchema = z.object({ preset: z.enum(['none', 'fade-up', 'fade-in', 'scale-up', 'slide-in', 'stagger-group']).default('fade-up'), trigger: z.enum(['mount', 'scroll-into-view']).default('scroll-into-view'), duration: z.number().min(100).max(2000).default(600), delay: z.number().min(0).max(2000).default(0), once: z.boolean().default(true), hover: z.enum(['none', 'lift', 'scale', 'spotlight']).default('lift') });
export const blockTypeSchema = z.enum(['hero', 'stats', 'projects', 'timeline', 'skills', 'contact', 'custom']);
export const fontSchema = z.enum(['theme', 'inter', 'georgia', 'arial', 'mono', 'trebuchet']);
export const designPresetSchema = z.enum(['classic', 'editorial', 'case-study', 'gallery', 'developer']);
export const textStyleSchema = z.object({ font: fontSchema.optional(), size: z.number().min(8).max(160).optional(), weight: z.number().int().min(300).max(900).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), lineHeight: z.number().min(0.8).max(3).optional(), letterSpacing: z.number().min(-5).max(20).optional(), align: z.enum(['left', 'center', 'right']).optional(), italic: z.boolean().optional(), highlight: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), link: z.string().max(2048).optional() });
export const textMarkSchema = z.object({ start: z.number().int().min(0), end: z.number().int().min(1), style: textStyleSchema });
export const textFieldStyleSchema = z.object({ style: textStyleSchema.default({}), marks: z.array(textMarkSchema).max(200).default([]) });
export const typographySchema = z.object({ displayFont: fontSchema.default('theme'), bodyFont: fontSchema.default('theme'), scale: z.number().min(0.75).max(1.5).default(1) });
export const blockSchema = z.object({ id: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/, 'Use a safe block ID.'), type: blockTypeSchema, name: z.string().min(1), visible: z.boolean().default(true), locked: z.boolean().default(false), content: z.record(z.string(), z.unknown()), text: z.record(z.string(), textFieldStyleSchema).default({}), layout: layoutSchema, responsive: z.object({ tablet: layoutSchema.partial().optional(), mobile: layoutSchema.partial().optional(), hiddenOn: z.array(breakpointSchema).default([]) }), style: z.object({ accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six digit hex color.').optional(), surface: z.enum(['default', 'glass', 'solid', 'outline']).default('default'), radius: z.number().min(0).max(48).optional(), effect: z.enum(['none', 'mesh', 'dots', 'grid', 'glow']).default('none') }), motion: motionSchema });
export const documentSchema = z.object({ version: z.literal(1), id: z.string().min(1), title: z.string().min(1), description: z.string().default(''), theme: z.string(), colorMode: z.enum(['light', 'dark', 'system']).default('dark'), designPreset: designPresetSchema.default('classic'), typography: typographySchema.default({ displayFont: 'theme', bodyFont: 'theme', scale: 1 }), blocks: z.array(blockSchema), updatedAt: z.string() });
export type PortfolioDocument = z.infer<typeof documentSchema>;
export type PortfolioBlock = PortfolioDocument['blocks'][number];
export type BlockType = PortfolioBlock['type'];

export function parseDocument(input: unknown): PortfolioDocument {
  const result = documentSchema.safeParse(input);
  if (!result.success) throw new Error('Invalid OpenFolio document: ' + result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; '));
  const ids = result.data.blocks.map(b => b.id);
  if (new Set(ids).size !== ids.length) throw new Error('Block IDs must be unique.');
  return result.data;
}
export function migrateDocument(input: unknown): PortfolioDocument {
  if (typeof input !== 'object' || input === null) throw new Error('Document must be an object.');
  const obj = input as Record<string, unknown>;
  if (obj.version !== 1) throw new Error(`Unsupported document version: ${String(obj.version)}`);
  return parseDocument(input);
}
export function newBlock(type: BlockType): PortfolioBlock {
  const defaults: Record<BlockType, Record<string, unknown>> = {
    hero: { eyebrow: 'AVAILABLE FOR WORK', title: 'Make your next chapter remarkable.', role: 'Designer & Developer', bio: 'A short introduction to your work and what drives it.', primaryLabel: 'Explore work', primaryUrl: '#projects', secondaryLabel: 'Get in touch', secondaryUrl: 'mailto:hello@example.com' },
    stats: { eyebrow: 'BY THE NUMBERS', title: 'Impact in focus', items: [{ value: '12+', label: 'Projects shipped' }, { value: '8', label: 'Years of craft' }, { value: '3M', label: 'People reached' }] },
    projects: { eyebrow: 'SELECTED WORK', title: 'Projects that made a difference', items: [{ title: 'New project', category: 'Product design', description: 'Describe your project, the challenge, and its impact.', tags: ['Design', 'Engineering'], url: '', repository: '', problem: '', approach: '', tradeoffs: '', outcome: '' }] },
    timeline: { eyebrow: 'EXPERIENCE', title: 'Where I have made an impact', items: [{ role: 'Senior Designer', organization: 'Your company', period: '2023 — Present', description: 'The work you did and the outcome it created.' }] },
    skills: { eyebrow: 'TOOLKIT', title: 'The craft behind the work', groups: [{ name: 'Design', items: ['Product strategy', 'Design systems', 'Prototyping'] }, { name: 'Engineering', items: ['React', 'TypeScript', 'Accessibility'] }] },
    contact: { eyebrow: 'LET’S CONNECT', title: 'Have something in mind?', bio: 'I am always interested in thoughtful collaborations and ambitious ideas.', email: 'hello@example.com', links: [{ label: 'GitHub', url: 'https://github.com' }, { label: 'LinkedIn', url: 'https://linkedin.com' }] },
    custom: { eyebrow: 'CUSTOM', title: 'Your custom embed', html: '<p>Your content goes here.</p>' }
  };
  return blockSchema.parse({ id: crypto.randomUUID(), type, name: type[0].toUpperCase() + type.slice(1), visible: true, locked: false, content: defaults[type], text: {}, layout: { mode: 'stack', columns: 1, gap: 24, padding: 0, align: 'start' }, responsive: { hiddenOn: [] }, style: { surface: 'default', effect: 'none' }, motion: { preset: 'fade-up', trigger: 'scroll-into-view', duration: 600, delay: 0, once: true, hover: 'lift' } });
}
export function createSampleDocument(): PortfolioDocument {
  const blocks = (['hero', 'stats', 'projects', 'timeline', 'skills', 'contact'] as const).map(newBlock);
  blocks[0].content = { eyebrow: 'OPEN TO NEW OPPORTUNITIES', title: 'Crafting digital experiences that feel human.', role: 'Product Designer & Creative Developer', bio: 'I’m Alex Morgan — a multidisciplinary maker turning complex ideas into simple, memorable products. I work at the intersection of design, code, and curiosity.', primaryLabel: 'Explore my work', primaryUrl: '#projects', secondaryLabel: 'Let’s talk', secondaryUrl: 'mailto:hello@alexmorgan.design', avatar: '' };
  blocks[1].content = { eyebrow: 'A LITTLE CONTEXT', title: 'Good work, measurable impact.', items: [{ value: '08', label: 'Years in the field' }, { value: '42', label: 'Products shipped' }, { value: '12M+', label: 'People reached' }] };
  blocks[2].content = { eyebrow: 'SELECTED WORK / 2022—2026', title: 'Ideas brought to life.', items: [{ title: 'Forma', category: 'Brand & Product', description: 'A calmer way to manage the money behind creative work.', tags: ['Fintech', 'Design System'], url: '', repository: '', problem: 'Financial tools overwhelm independent teams.', approach: 'A focused, human-first design system.', tradeoffs: 'Prioritized clarity over data density.', outcome: 'Increased activation by 38%.' }, { title: 'Monograph', category: 'Digital Experience', description: 'An editorial home for the next generation of independent voices.', tags: ['Publishing', 'Web'], url: '', repository: '', problem: 'Creators lacked a distinctive publishing home.', approach: 'Editorial layouts with flexible modules.', tradeoffs: 'Kept the authoring model intentionally small.', outcome: 'Launched with 120 writers.' }, { title: 'Orbit', category: 'Product Strategy', description: 'Making complex team workflows feel effortless and connected.', tags: ['SaaS', 'Collaboration'], url: '', repository: '', problem: 'Teams lost context across tools.', approach: 'Unified projects and communication.', tradeoffs: 'Progressive disclosure of advanced controls.', outcome: 'Reduced task setup time by 45%.' }] };
  blocks[3].content = { eyebrow: 'THE JOURNEY', title: 'Experience that shaped my practice.', items: [{ role: 'Principal Product Designer', organization: 'Northstar Studio', period: '2023 — Present', description: 'Leading a small team building confident, accessible financial products.' }, { role: 'Senior Design Engineer', organization: 'Instrument', period: '2020 — 2023', description: 'Bridged design and engineering across ambitious digital experiences.' }, { role: 'Product Designer', organization: 'Independent', period: '2018 — 2020', description: 'Partnered with founders to turn early concepts into useful products.' }] };
  return { version: 1, id: crypto.randomUUID(), title: 'Alex Morgan — Portfolio', description: 'Product designer and creative developer portfolio', theme: 'obsidian', colorMode: 'dark', designPreset: 'classic', typography: { displayFont: 'theme', bodyFont: 'theme', scale: 1 }, blocks, updatedAt: new Date().toISOString() };
}
export function layoutAt(block: PortfolioBlock, breakpoint: Breakpoint) { return { ...block.layout, ...(breakpoint === 'desktop' ? {} : block.responsive[breakpoint]) }; }
export function visualLayout(block: PortfolioBlock, breakpoint: Breakpoint) {
  const layout = layoutAt(block, breakpoint);
  const presetColumns = block.type === 'stats' ? 3 : block.type === 'projects' || block.type === 'skills' ? 2 : 1;
  const columns = layout.mode === 'stack' ? presetColumns : layout.columns;
  return { ...layout, columns, bentoSpan: layout.mode === 'bento' && columns > 1 ? 2 : 1, justify: layout.align === 'center' ? 'center' : layout.align === 'end' ? 'flex-end' : 'flex-start' };
}
