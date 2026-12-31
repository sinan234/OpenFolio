import { z } from 'zod';

export const compositionKindSchema = z.enum(['text', 'image', 'card', 'button', 'badge', 'quote', 'details', 'video', 'shape']);
export const compositionItemSchema = z.object({
  id: z.string().uuid(),
  kind: compositionKindSchema,
  eyebrow: z.string().max(160).default(''),
  title: z.string().max(500).default(''),
  body: z.string().max(5000).default(''),
  url: z.string().max(2048).default(''),
  assetId: z.string().uuid().nullable().default(null),
  alt: z.string().max(500).default(''),
  decorative: z.boolean().default(false),
  art: z.boolean().default(false),
  span: z.number().int().min(1).max(12).default(6),
  tabletSpan: z.number().int().min(1).max(12).default(12),
  mobileSpan: z.number().int().min(1).max(12).default(12),
  tone: z.enum(['plain', 'card', 'accent', 'terminal']).default('plain')
});
export type CompositionItem = z.infer<typeof compositionItemSchema>;
export type CompositionKind = CompositionItem['kind'];

export function newCompositionItem(kind: CompositionKind): CompositionItem {
  const defaults: Record<CompositionKind, Partial<CompositionItem>> = {
    text: { eyebrow: 'YOUR STORY', title: 'A headline with purpose.', body: 'Tell visitors what you do and why it matters.', span: 6 },
    image: { span: 6, alt: 'Describe this image' },
    card: { eyebrow: 'FEATURED', title: 'A story worth sharing', body: 'Explain the work, the challenge, and the result.', span: 4, tone: 'card' },
    button: { title: 'Explore my work', url: '#projects', span: 3 },
    badge: { title: 'AVAILABLE FOR WORK', span: 3, tone: 'card' },
    quote: { body: 'A thoughtful recommendation from a collaborator.', title: 'Colleague name', eyebrow: 'TESTIMONIAL', span: 4, tone: 'card' },
    details: { eyebrow: 'READ MORE', title: 'A deeper look', body: 'Add the details visitors can expand when they want to learn more.', span: 6, tone: 'card' },
    shape: { title:'spark', span:2,tabletSpan:3,mobileSpan:4 },
    video: { title: 'A recorded talk', body: 'Add a YouTube or Vimeo link to embed a recording.', span: 6, tone: 'card' }
  };
  return compositionItemSchema.parse({ id: crypto.randomUUID(), kind, ...defaults[kind] });
}
