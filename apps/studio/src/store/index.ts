import { create } from 'zustand';
import { z } from 'zod';
import { paletteSchema, createSampleDocument, designPresetSchema, typographySchema, migrateDocument, parseDocument, newBlock, withStarterPortrait, type PortfolioDocument, type PortfolioBlock, type BlockType, type Breakpoint } from '@openfolio/schema';

export type Snapshot = { id: string; name: string; createdAt: string; document: PortfolioDocument };
const savedBrandSchema = z.object({ palette: paletteSchema.optional(), id: z.string(), name: z.string().min(1), theme: z.string(), designPreset: designPresetSchema, colorMode: z.enum(['light', 'dark', 'system']), typography: typographySchema });
export type SavedBrand = z.infer<typeof savedBrandSchema>;
type DesignPreset = PortfolioDocument['designPreset'];
type StudioState = {
  elementKeys: string[]; document: PortfolioDocument; selectedId: string | null; selectedItemId: string | null; selectedTextPath: string | null; previewDesign: DesignPreset | null; studioMode: 'light' | 'dark'; breakpoint: Breakpoint; zoom: number; leftTab: 'blocks' | 'layers' | 'design'; inspectorTab: 'content' | 'media' | 'text' | 'layout' | 'style' | 'motion'; history: PortfolioDocument[]; future: PortfolioDocument[]; snapshots: Snapshot[]; savedBrands: SavedBrand[]; saveError: string | null;
  setSelected: (id: string | null) => void; setSelectedItemId: (id: string | null) => void; setSelectedTextPath: (path: string | null) => void; setPreviewDesign: (id: DesignPreset | null) => void; setStudioMode: (mode: 'light' | 'dark') => void; setBreakpoint: (breakpoint: Breakpoint) => void; setZoom: (zoom: number) => void; setLeftTab: (tab: StudioState['leftTab']) => void; setInspectorTab: (tab: StudioState['inspectorTab']) => void;
  commit: (update: (doc: PortfolioDocument) => PortfolioDocument) => void; replaceDocument: (document: PortfolioDocument) => void; updateBlock: (id: string, update: (block: PortfolioBlock) => PortfolioBlock) => void; addBlock: (type: BlockType) => void; moveBlock: (id: string, direction: -1 | 1) => void; reorderBlock: (sourceId: string, targetId: string) => void; reorderCompositionItem: (blockId: string, sourceId: string, targetId: string) => void; duplicateBlock: (id: string) => void; removeBlock: (id: string) => void; undo: () => void; redo: () => void; createSnapshot: (name: string) => void; restoreSnapshot: (id: string) => void; deleteSnapshot: (id: string) => void; saveBrand: (name: string) => void; applyBrand: (id: string) => void; deleteBrand: (id: string) => void;
};
const STORAGE = 'openfolio.studio.v1';
function initial(): { document: PortfolioDocument; snapshots: Snapshot[]; savedBrands: SavedBrand[]; studioMode: 'light' | 'dark' } { try { const saved = JSON.parse(localStorage.getItem(STORAGE) || 'null'); if (saved) return { document: withStarterPortrait(migrateDocument(saved.document)), snapshots: (saved.snapshots || []).filter((s: Snapshot) => { try { parseDocument(s.document); return true; } catch { return false; } }), savedBrands: Array.isArray(saved.savedBrands) ? saved.savedBrands.flatMap((item: unknown) => { const result = savedBrandSchema.safeParse(item); return result.success ? [result.data] : []; }) : [], studioMode: saved.studioMode === 'light' ? 'light' : 'dark' }; } catch { /* sample fallback */ } return { document: createSampleDocument(), snapshots: [], savedBrands: [], studioMode: 'dark' }; }
const loaded = initial();
export const useStudio = create<StudioState>((set, get) => ({
  ...loaded, elementKeys: [], selectedId: null, selectedItemId: null, selectedTextPath: null, previewDesign: null, breakpoint: 'desktop', zoom: 50, leftTab: 'blocks', inspectorTab: 'content', history: [], future: [], saveError: null,
  setSelected: selectedId => set({ elementKeys: [], selectedId, selectedItemId: selectedId === get().selectedId ? get().selectedItemId : null, selectedTextPath: selectedId === get().selectedId ? get().selectedTextPath : null }), setSelectedItemId: selectedItemId => set({ selectedItemId }), setSelectedTextPath: selectedTextPath => set({ selectedTextPath }), setPreviewDesign: previewDesign => set({ previewDesign }), setStudioMode: studioMode => set({ studioMode }), setBreakpoint: breakpoint => set({ breakpoint }), setZoom: zoom => set({ zoom: Math.max(50, Math.min(150, zoom)) }), setLeftTab: leftTab => set({ leftTab }), setInspectorTab: inspectorTab => set({ inspectorTab }),
  commit: update => { const state = get(); const next = parseDocument(update(structuredClone(state.document))); next.updatedAt = new Date().toISOString(); set({ document: next, history: [...state.history.slice(-49), state.document], future: [] }); },
  replaceDocument: document => { const state = get(); set({ elementKeys: [], document: parseDocument(document), history: [...state.history.slice(-49), state.document], future: [], selectedId: null, selectedItemId: null, selectedTextPath: null }); },
  updateBlock: (id, update) => { const current = get().document.blocks.find(block => block.id === id); if (!current) return; if (current.locked && update(structuredClone(current)).locked) return; get().commit(doc => ({ ...doc, blocks: doc.blocks.map(b => b.id === id ? update(b) : b) })); },
  addBlock: type => { const block = newBlock(type); get().commit(doc => ({ ...doc, blocks: [...doc.blocks, block] })); set({ elementKeys: [], selectedId: block.id, selectedItemId: null, inspectorTab: 'content' }); },
  moveBlock: (id, direction) => { const blocks = get().document.blocks; const index = blocks.findIndex(block => block.id === id); if (index < 0 || blocks[index].locked || index + direction < 0 || index + direction >= blocks.length) return; get().commit(doc => { const i = doc.blocks.findIndex(b => b.id === id), j = i + direction; [doc.blocks[i], doc.blocks[j]] = [doc.blocks[j], doc.blocks[i]]; return doc; }); },
  reorderBlock: (sourceId, targetId) => { const blocks = get().document.blocks; if (sourceId === targetId || !blocks.some(block => block.id === targetId) || blocks.find(block => block.id === sourceId)?.locked !== false) return; get().commit(doc => { const source = doc.blocks.findIndex(block => block.id === sourceId); const target = doc.blocks.findIndex(block => block.id === targetId); const [block] = doc.blocks.splice(source, 1); doc.blocks.splice(target, 0, block); return doc; }); },
  reorderCompositionItem: (blockId, sourceId, targetId) => {
    const block = get().document.blocks.find(item => item.id === blockId);
    if (!block || block.type !== 'composition' || block.locked || block.elements?.['item-'+sourceId]?.locked || sourceId === targetId) return;
    const items = block.content.items as { id: string }[];
    if (!items.some(item => item.id === sourceId) || !items.some(item => item.id === targetId)) return;
    get().updateBlock(blockId, current => {
      const old = current.content.items as { id: string }[];
      const next = [...old];
      const [moved] = next.splice(next.findIndex(item => item.id === sourceId), 1);
      next.splice(next.findIndex(item => item.id === targetId), 0, moved);
      const indexById = new Map(next.map((item, index) => [item.id, index]));
      const text = Object.fromEntries(Object.entries(current.text).map(([path, value]) => {
        const match = /^items\.(\d+)\.(.+)$/.exec(path);
        return match && old[Number(match[1])] ? [`items.${indexById.get(old[Number(match[1])].id)}.${match[2]}`, value] : [path, value];
      }));
      return { ...current, content: { ...current.content, items: next }, text };
    });
  },
  duplicateBlock: id => { const source = get().document.blocks.find(b => b.id === id); if (!source) return; const copy = { ...structuredClone(source), id: crypto.randomUUID(), name: `${source.name} copy` }; get().commit(doc => { const index = doc.blocks.findIndex(b => b.id === id); doc.blocks.splice(index + 1, 0, copy); return doc; }); set({ elementKeys: [], selectedId: copy.id }); },
  removeBlock: id => { if (get().document.blocks.find(block => block.id === id)?.locked) return; get().commit(doc => ({ ...doc, blocks: doc.blocks.filter(b => b.id !== id) })); if (get().selectedId === id) set({ elementKeys: [], selectedId: null, selectedItemId: null, selectedTextPath: null }); },
  undo: () => { const s = get(); if (!s.history.length) return; set({ document: s.history.at(-1)!, history: s.history.slice(0, -1), future: [s.document, ...s.future] }); },
  redo: () => { const s = get(); if (!s.future.length) return; set({ document: s.future[0], future: s.future.slice(1), history: [...s.history, s.document] }); },
  createSnapshot: name => { const s = get(); set({ snapshots: [...s.snapshots, { id: crypto.randomUUID(), name: name.trim() || `Snapshot ${s.snapshots.length + 1}`, createdAt: new Date().toISOString(), document: structuredClone(s.document) }] }); },
  restoreSnapshot: id => { const snapshot = get().snapshots.find(s => s.id === id); if (snapshot) get().replaceDocument(structuredClone(snapshot.document)); },
  deleteSnapshot: id => set(s => ({ snapshots: s.snapshots.filter(snapshot => snapshot.id !== id) })),
  saveBrand: name => { const doc = get().document; const brand: SavedBrand = { id: crypto.randomUUID(), name: name.trim() || `Brand style ${get().savedBrands.length + 1}`, palette: doc.palette, theme: doc.theme, designPreset: doc.designPreset, colorMode: doc.colorMode, typography: structuredClone(doc.typography) }; set(state => ({ savedBrands: [...state.savedBrands, brand] })); },
  applyBrand: id => { const brand = get().savedBrands.find(item => item.id === id); if (brand) get().commit(doc => ({ ...doc, palette: brand.palette, theme: brand.theme, designPreset: brand.designPreset, colorMode: brand.colorMode, typography: structuredClone(brand.typography) })); },
  deleteBrand: id => set(state => ({ savedBrands: state.savedBrands.filter(item => item.id !== id) }))
}));
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useStudio.subscribe(state => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(STORAGE, JSON.stringify({ document: state.document, snapshots: state.snapshots, savedBrands: state.savedBrands, studioMode: state.studioMode })); if (useStudio.getState().saveError) useStudio.setState({ saveError: null }); } catch { if (!useStudio.getState().saveError) useStudio.setState({ saveError: 'Local save failed. Export a backup before closing this tab.' }); } }, 300); });
