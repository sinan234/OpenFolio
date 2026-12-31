import { elementsSchema, paletteSchema, fontDataSchema } from './visual';
export * from './visual';
import { z } from 'zod';
import { compositionItemSchema, newCompositionItem } from './composition';
export { compositionItemSchema, newCompositionItem } from './composition';
export type { CompositionItem, CompositionKind } from './composition';

export const breakpointSchema = z.enum(['desktop', 'tablet', 'mobile']);
export type Breakpoint = z.infer<typeof breakpointSchema>;
export const layoutSchema = z.object({ mode: z.enum(['stack', 'grid', 'bento']).default('stack'), columns: z.number().int().min(1).max(6).default(1), gap: z.number().min(0).max(96).default(24), padding: z.number().min(0).max(160).default(0), align: z.enum(['start', 'center', 'end']).default('start') });
export const motionSchema = z.object({ preset: z.enum(['none', 'fade-up', 'fade-in', 'scale-up', 'slide-in', 'stagger-group']).default('fade-up'), trigger: z.enum(['mount', 'scroll-into-view']).default('scroll-into-view'), duration: z.number().min(100).max(2000).default(600), delay: z.number().min(0).max(2000).default(0), once: z.boolean().default(true), hover: z.enum(['none', 'lift', 'scale', 'spotlight']).default('lift') });
export const blockTypeSchema = z.enum(['hero', 'stats', 'projects', 'timeline', 'skills', 'contact', 'image', 'gallery', 'text', 'custom', 'composition']);
export const SAMPLE_PORTRAIT_ID = '00000000-0000-4000-8000-000000000001';
const samplePortrait = { id: SAMPLE_PORTRAIT_ID, name: 'Alex Morgan sample portrait.png', mime: 'image/png' as const, width: 1199, height: 1312, size: 2187571 };
export const assetSchema = z.object({ id: z.string().uuid(), name: z.string().min(1).max(240), mime: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']), width: z.number().int().positive(), height: z.number().int().positive(), size: z.number().int().positive() });
export const mediaSchema = z.object({ assetId: z.string().uuid().nullable().default(null), alt: z.string().max(500).default(''), decorative: z.boolean().default(false), fit: z.enum(['cover', 'contain']).default('cover'), placement: z.enum(['above', 'beside', 'background']).default('beside'), focalX: z.number().min(0).max(100).default(50), focalY: z.number().min(0).max(100).default(50) });
export const fontSchema = z.enum(['theme', 'inter', 'georgia', 'arial', 'mono', 'trebuchet']);
export const designPresetSchema = z.enum(['classic', 'editorial', 'case-study', 'gallery', 'developer']);
export const textStyleSchema = z.object({ font: fontSchema.optional(), size: z.number().min(8).max(160).optional(), weight: z.number().int().min(300).max(900).optional(), color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), lineHeight: z.number().min(0.8).max(3).optional(), letterSpacing: z.number().min(-5).max(20).optional(), align: z.enum(['left', 'center', 'right']).optional(), italic: z.boolean().optional(), highlight: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), link: z.string().max(2048).optional() });
export const textMarkSchema = z.object({ start: z.number().int().min(0), end: z.number().int().min(1), style: textStyleSchema });
export const textFieldStyleSchema = z.object({ style: textStyleSchema.default({}), marks: z.array(textMarkSchema).max(200).default([]) });
export const typographySchema = z.object({ displayFont: fontSchema.default('theme'), bodyFont: fontSchema.default('theme'), scale: z.number().min(0.75).max(1.5).default(1) });
export const blockSchema = z.object({ elements: elementsSchema.optional(), id: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/, 'Use a safe block ID.'), type: blockTypeSchema, name: z.string().min(1), visible: z.boolean().default(true), locked: z.boolean().default(false), content: z.record(z.string(), z.unknown()), media: mediaSchema.default({ assetId: null, alt: '', decorative: false, fit: 'cover', placement: 'beside', focalX: 50, focalY: 50 }), text: z.record(z.string(), textFieldStyleSchema).default({}), layout: layoutSchema, responsive: z.object({ tablet: layoutSchema.partial().optional(), mobile: layoutSchema.partial().optional(), hiddenOn: z.array(breakpointSchema).default([]) }), style: z.object({ accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six digit hex color.').optional(), surface: z.enum(['default', 'glass', 'solid', 'outline']).default('default'), radius: z.number().min(0).max(48).optional(), effect: z.enum(['none', 'mesh', 'dots', 'grid', 'glow']).default('none') }), motion: motionSchema });
export const documentSchema = z.object({ palette: paletteSchema.optional(), fontData: fontDataSchema.optional(), version: z.literal(2), id: z.string().min(1), title: z.string().min(1), description: z.string().default(''), theme: z.string(), colorMode: z.enum(['light', 'dark', 'system']).default('dark'), designPreset: designPresetSchema.default('classic'), typography: typographySchema.default({ displayFont: 'theme', bodyFont: 'theme', scale: 1 }), assets: z.record(z.string().uuid(), assetSchema).default({}), blocks: z.array(blockSchema), updatedAt: z.string() });
export type PortfolioDocument = z.infer<typeof documentSchema>;
export type PortfolioBlock = PortfolioDocument['blocks'][number];
export type BlockType = PortfolioBlock['type'];

export function parseDocument(input: unknown): PortfolioDocument {
  const source = typeof input === 'object' && input !== null && (input as Record<string, unknown>).version === 1 ? { ...input, version: 2 } : input;
  const result = documentSchema.safeParse(source);
  if (!result.success) throw new Error('Invalid OpenFolio document: ' + result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; '));
  const ids = result.data.blocks.map(b => b.id);
  if (new Set(ids).size !== ids.length) throw new Error('Block IDs must be unique.');
  for (const block of result.data.blocks) {
    if (block.media.assetId && !result.data.assets[block.media.assetId]) throw new Error(`Missing image asset for ${block.name}.`);
    if (block.type === 'composition') {
      const items = z.array(compositionItemSchema).max(60).parse(block.content.items);
      if (new Set(items.map(item => item.id)).size !== items.length) throw new Error(`Composition item IDs must be unique in ${block.name}.`);
      for (const item of items) if (item.assetId && !result.data.assets[item.assetId]) throw new Error(`Missing image asset for ${block.name} item ${item.title || item.id}.`);
      if (block.content.anchor !== undefined && !/^[a-z][a-z0-9-]{0,39}$/.test(String(block.content.anchor))) throw new Error(`Invalid section anchor in ${block.name}.`);
      block.content.items = items;
    }
  }
  return result.data;
}
export function migrateDocument(input: unknown): PortfolioDocument {
  if (typeof input !== 'object' || input === null) throw new Error('Document must be an object.');
  const obj = input as Record<string, unknown>;
  if (obj.version !== 1 && obj.version !== 2) throw new Error(`Unsupported document version: ${String(obj.version)}`);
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
    image: { eyebrow: 'A CLOSER LOOK', title: 'The work in detail', caption: '' },
    gallery: { eyebrow: 'VISUAL STORY', title: 'Selected moments', items: [] },
    text: { eyebrow: 'A NOTE FROM ME', title: 'A little more about the work', body: 'Tell your story in your own words. Select text on the canvas to style it or add a link.' },
    custom: { eyebrow: 'CUSTOM', title: 'Your custom embed', html: '<p>Your content goes here.</p>' },
    composition: { eyebrow: 'YOUR STORY', title: 'A section built your way', anchor: 'section', items: [newCompositionItem('text'), newCompositionItem('image')] }
  };
  return blockSchema.parse({ id: crypto.randomUUID(), type, name: type[0].toUpperCase() + type.slice(1), visible: true, locked: false, content: defaults[type], media: {}, text: {}, layout: { mode: 'stack', columns: 1, gap: 24, padding: 0, align: 'start' }, responsive: { hiddenOn: [] }, style: { surface: 'default', effect: 'none' }, motion: { preset: 'fade-up', trigger: 'scroll-into-view', duration: 600, delay: 0, once: true, hover: 'lift' } });
}
export function createSampleDocument(): PortfolioDocument {
  const blocks = (['hero', 'stats', 'projects', 'timeline', 'skills', 'contact'] as const).map(newBlock);
  blocks[0].content = { eyebrow: 'OPEN TO NEW OPPORTUNITIES', title: 'Crafting digital experiences that feel human.', role: 'Product Designer & Creative Developer', bio: 'I’m Alex Morgan — a multidisciplinary maker turning complex ideas into simple, memorable products. I work at the intersection of design, code, and curiosity.', primaryLabel: 'Explore my work', primaryUrl: '#projects', secondaryLabel: 'Let’s talk', secondaryUrl: 'mailto:hello@alexmorgan.design', avatar: '' };
  blocks[1].content = { eyebrow: 'A LITTLE CONTEXT', title: 'Good work, measurable impact.', items: [{ value: '08', label: 'Years in the field' }, { value: '42', label: 'Products shipped' }, { value: '12M+', label: 'People reached' }] };
  blocks[2].content = { eyebrow: 'SELECTED WORK / 2022—2026', title: 'Ideas brought to life.', items: [{ title: 'Forma', category: 'Brand & Product', description: 'A calmer way to manage the money behind creative work.', tags: ['Fintech', 'Design System'], url: '', repository: '', problem: 'Financial tools overwhelm independent teams.', approach: 'A focused, human-first design system.', tradeoffs: 'Prioritized clarity over data density.', outcome: 'Increased activation by 38%.' }, { title: 'Monograph', category: 'Digital Experience', description: 'An editorial home for the next generation of independent voices.', tags: ['Publishing', 'Web'], url: '', repository: '', problem: 'Creators lacked a distinctive publishing home.', approach: 'Editorial layouts with flexible modules.', tradeoffs: 'Kept the authoring model intentionally small.', outcome: 'Launched with 120 writers.' }, { title: 'Orbit', category: 'Product Strategy', description: 'Making complex team workflows feel effortless and connected.', tags: ['SaaS', 'Collaboration'], url: '', repository: '', problem: 'Teams lost context across tools.', approach: 'Unified projects and communication.', tradeoffs: 'Progressive disclosure of advanced controls.', outcome: 'Reduced task setup time by 45%.' }] };
  blocks[3].content = { eyebrow: 'THE JOURNEY', title: 'Experience that shaped my practice.', items: [{ role: 'Principal Product Designer', organization: 'Northstar Studio', period: '2023 — Present', description: 'Leading a small team building confident, accessible financial products.' }, { role: 'Senior Design Engineer', organization: 'Instrument', period: '2020 — 2023', description: 'Bridged design and engineering across ambitious digital experiences.' }, { role: 'Product Designer', organization: 'Independent', period: '2018 — 2020', description: 'Partnered with founders to turn early concepts into useful products.' }] };
  blocks[0].media = { ...blocks[0].media, assetId: SAMPLE_PORTRAIT_ID, alt: 'Portrait of Alex Morgan, the fictional portfolio owner', placement: 'beside' };
  return { version: 2, id: crypto.randomUUID(), title: 'Alex Morgan — Portfolio', description: 'Product designer and creative developer portfolio', theme: 'obsidian', colorMode: 'dark', designPreset: 'classic', typography: { displayFont: 'theme', bodyFont: 'theme', scale: 1 }, assets: { [SAMPLE_PORTRAIT_ID]: samplePortrait }, blocks, updatedAt: new Date().toISOString() };
}

/** An editable example built entirely from the same blocks and assets as user portfolios. */
export function createShowcaseDocument(): PortfolioDocument {
  const doc = createSampleDocument();
  const [hero, stats, , timeline, , contact] = doc.blocks;
  doc.title = 'Alex Morgan — Design Engineer';
  doc.description = 'A sample design engineer portfolio built with OpenFolio.';
  doc.theme = 'signal';
  doc.colorMode = 'light';
  doc.designPreset = 'classic';
  doc.typography = { displayFont: 'inter', bodyFont: 'inter', scale: 1 };
  hero.name = 'Introduction';
  hero.content = { eyebrow: 'DESIGN ENGINEER · AVAILABLE FOR SELECT WORK', title: 'Digital work with clarity and character.', role: 'I turn complex systems into memorable experiences.', bio: 'I’m Alex Morgan, a design engineer shaping useful products from the first sketch to production. My work brings design systems, thoughtful interfaces, and resilient code together.', primaryLabel: 'Explore the work', primaryUrl: '#projects', secondaryLabel: 'Start a conversation', secondaryUrl: '#contact' };
  hero.media.alt = 'Portrait of Alex Morgan, the fictional owner of this sample portfolio';
  stats.name = 'Proof in numbers';
  stats.content = { eyebrow: 'THE SHORT VERSION', title: 'Ideas backed by craft.', items: [{ value: '08', label: 'Years across design and code' }, { value: '42', label: 'Products shipped with teams' }, { value: '12M+', label: 'People reached by the work' }] };
  const item = (kind: import('./composition').CompositionKind, patch: Partial<import('./composition').CompositionItem>) => ({ ...newCompositionItem(kind), ...patch });
  const section = (name: string, eyebrow: string, title: string, anchor: string, items: ReturnType<typeof item>[]) => {
    const block = newBlock('composition');
    block.name = name;
    block.content = { eyebrow, title, anchor, items };
    block.motion.preset = 'fade-up';
    return block;
  };
  const dossier = section('About and approach', '01 / THE PERSON BEHIND THE WORK', 'Building with both sides of the brain.', 'about', [
    item('text', { eyebrow: 'ABOUT ALEX', title: 'Curious by nature. Precise by practice.', body: 'I like projects where the details matter: an interface that feels effortless, a system that stays understandable, and a team that can keep building after launch.\n\nMy approach is simple: listen closely, prototype early, and make decisions that hold up in the real world.', span: 7 }),
    item('card', { eyebrow: 'ALEX@PORTFOLIO ~', title: 'System online.', body: '> role: Design Engineer\n> focus: Interfaces + systems\n> tools: Figma, React, TypeScript\n> principle: Make it useful. Make it human.', tone: 'terminal', span: 5 }),
    item('badge', { title: 'DESIGN SYSTEMS', tone: 'card', span: 3, tabletSpan: 6 }),
    item('badge', { title: 'FRONTEND ENGINEERING', tone: 'card', span: 3, tabletSpan: 6 }),
    item('badge', { title: 'ACCESSIBILITY', tone: 'card', span: 3, tabletSpan: 6 }),
    item('badge', { title: 'PRODUCT THINKING', tone: 'card', span: 3, tabletSpan: 6 })
  ]);
  const projects = section('Selected projects', '02 / SELECTED WORK', 'A few things made with intention.', 'projects', [
    item('card', { eyebrow: '01 / FINTECH · PRODUCT DESIGN', title: 'Forma', body: 'A calmer way for independent teams to understand their money. Reframed complex reports into a focused dashboard and a reusable design language.\n\nOutcome: 38% more people completed setup.', tone: 'card', span: 7, art: true }),
    item('card', { eyebrow: '02 / PUBLISHING · WEB', title: 'Monograph', body: 'A flexible editorial home for independent voices. Built modular story layouts that keep the writing, imagery, and reading experience at the center.', tone: 'card', span: 5, art: true }),
    item('card', { eyebrow: '03 / SAAS · SYSTEMS', title: 'Orbit', body: 'One place for teams to reconnect projects, discussion, and decisions. Progressive disclosure keeps the interface approachable without hiding its depth.', tone: 'card', span: 5, art: true }),
    item('text', { eyebrow: 'HOW I TELL A PROJECT STORY', title: 'Show the thinking, not just the pixels.', body: 'For every project, explain the problem, your role, the difficult choices, and what changed after launch. Replace this sample copy with your own work in the Inspector.', span: 7, tone: 'accent' })
  ]);
  timeline.name = 'Experience';
  timeline.content = { eyebrow: '03 / THE JOURNEY', title: 'Teams, roles, and lessons.', items: [{ role: 'Principal Product Designer', organization: 'Northstar Studio', period: '2023 — Present', description: 'Leading cross-functional work on accessible financial tools, from strategy through implementation.' }, { role: 'Senior Design Engineer', organization: 'Instrument', period: '2020 — 2023', description: 'Built design systems and responsive interfaces for ambitious digital products.' }, { role: 'Independent Designer', organization: 'Selected collaborations', period: '2018 — 2020', description: 'Helped early teams find their product voice and turn rough ideas into useful releases.' }] };
  const credentials = section('Credentials and community', '04 / BEYOND THE BRIEF', 'The work extends beyond the screen.', 'credentials', [
    item('card', { eyebrow: 'COMMUNITY', title: 'Sharing the process', body: 'Talks and workshops about making design systems practical for real product teams.', tone: 'card', span: 4 }),
    item('card', { eyebrow: 'OPEN SOURCE', title: 'Tools for makers', body: 'Small reusable components, patterns, and notes that help others build with more confidence.', tone: 'card', span: 4 }),
    item('card', { eyebrow: 'LEARNING', title: 'Always in progress', body: 'A continuing practice in accessibility, systems thinking, and new ways to work across disciplines.', tone: 'card', span: 4 })
  ]);
  const testimonials = section('Testimonials', '05 / KIND WORDS', 'Good work is a team effort.', 'testimonials', [
    item('quote', { body: '“Alex brings rare care to both the visual detail and the engineering underneath it.”', title: 'A collaborator', eyebrow: 'PRODUCT PARTNER', tone: 'card', span: 6 }),
    item('quote', { body: '“The team could move faster because the system was clear, documented, and genuinely enjoyable to use.”', title: 'A teammate', eyebrow: 'DESIGN SYSTEMS', tone: 'card', span: 6 })
  ]);
  const talks = section('Writing and talks', '06 / NOTES FROM THE FIELD', 'What I am thinking about.', 'talks', [
    item('details', { eyebrow: 'TALK · DESIGN SYSTEMS', title: 'Designing for the second release', body: 'How to build a visual language that can grow with the product and the people maintaining it. This sample session explores token choices, component boundaries, documentation, and the decisions that matter after launch.', tone: 'card', span: 6 }),
    item('details', { eyebrow: 'ESSAY · PRODUCT THINKING', title: 'Useful before beautiful', body: 'A reflection on balancing expression, clarity, and accessibility in everyday product work. Start by understanding the task and the people doing it, then give the interface a character that supports both.', tone: 'card', span: 6 })
  ]);
  contact.name = 'Contact';
  contact.content = { eyebrow: '07 / GET IN TOUCH', title: 'Have something thoughtful in mind?', bio: 'I would love to hear about the problem you are solving and the people you are building for.', email: 'hello@example.com', links: [{ label: 'GitHub', url: 'https://github.com' }, { label: 'LinkedIn', url: 'https://linkedin.com' }] };
  doc.blocks = [hero, stats, dossier, projects, timeline, credentials, testimonials, talks, contact];
  return parseDocument(doc);
}
export function withStarterPortrait(doc: PortfolioDocument): PortfolioDocument {
  const hero = doc.blocks.find(block => block.type === 'hero');
  if (doc.title !== 'Alex Morgan — Portfolio' || hero?.content.title !== 'Crafting digital experiences that feel human.' || hero.media.assetId || Object.keys(doc.assets).length) return doc;
  return { ...doc, assets: { ...doc.assets, [SAMPLE_PORTRAIT_ID]: samplePortrait }, blocks: doc.blocks.map(block => block.id === hero.id ? { ...block, media: { ...block.media, assetId: SAMPLE_PORTRAIT_ID, alt: 'Portrait of Alex Morgan, the fictional portfolio owner', placement: 'beside' } } : block) };
}
export function layoutAt(block: PortfolioBlock, breakpoint: Breakpoint) { return { ...block.layout, ...(breakpoint === 'desktop' ? {} : block.responsive[breakpoint]) }; }
export function visualLayout(block: PortfolioBlock, breakpoint: Breakpoint) {
  const layout = layoutAt(block, breakpoint);
  const presetColumns = block.type === 'stats' ? 3 : block.type === 'projects' || block.type === 'skills' ? 2 : 1;
  const columns = layout.mode === 'stack' ? presetColumns : layout.columns;
  return { ...layout, columns, bentoSpan: layout.mode === 'bento' && columns > 1 ? 2 : 1, justify: layout.align === 'center' ? 'center' : layout.align === 'end' ? 'flex-end' : 'flex-start' };
}
