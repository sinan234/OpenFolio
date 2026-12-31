import { z } from 'zod';

export const roles = ['background','surface','surfaceAlt','foreground','muted','accent','accentText','border'] as const;
const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
const colors = z.partialRecord(z.enum(roles), hex);
export const paletteSchema = z.object({ light: colors.optional(), dark: colors.optional() });
const number = (min=0,max=3000) => z.number().min(min).max(max);
const paint = z.union([hex,z.enum(roles)]);
export const visualSchema = z.object({
  width:number(1,100), maxWidth:number(1), height:number(1), x:number(-3000), y:number(-3000),
  z:number(-50,100).int(), free:z.boolean(), hidden:z.boolean(), order:number(-500,500),
  margin:number(-200,300), padding:number(0,240), radius:number(0,500), border:number(0,50),
  align:z.enum(['left','center','right']), opacity:number(0,100),
  fill:paint, ink:paint, stroke:paint, end:paint, angle:number(0,360), stop:number(0,100),
  gradient:z.enum(['solid','linear','radial']), clip:z.boolean(), shadow:z.enum(['none','soft','deep']),
  hover:z.enum(['none','lift','grow']), underline:z.boolean(), customFont:z.boolean(),
  focalX:number(0,100), focalY:number(0,100), fit:z.enum(['contain','cover']),
  size:number(8,160)
}).partial();
export type Visual = z.infer<typeof visualSchema>;
export const elementsSchema = z.record(z.string().regex(/^[a-zA-Z0-9_.-]{1,140}$/),z.object({
  name:z.string().max(100).optional(), locked:z.boolean().optional(), group:z.string().uuid().optional(),
  desktop:visualSchema.optional(),tablet:visualSchema.optional(),mobile:visualSchema.optional()
}));
export const fontDataSchema=z.string().max(700000).regex(/^d09GM[g-v][a-zA-Z0-9+/]+=*$/);
