import { describe, expect, it } from 'vitest';
import { createSampleDocument, createShowcaseDocument, newBlock, newCompositionItem, parseDocument, SAMPLE_PORTRAIT_ID, visualLayout, withStarterPortrait } from '@openfolio/schema';
import { contrastRatio, designCompositionCss, themes } from '@openfolio/themes';
import { importResumeJson } from '@openfolio/importers';
import { renderBlockHtml, safeVideoEmbed } from '@openfolio/blocks';
import { clearRangeStyle, rebaseMarks, removeCollectionEntry, replaceFieldText, setElementStyle, setRangeStyle, textSegments } from '@openfolio/typography';
import { exportReactFiles, exportReactZip, exportSingleHtml, exportStaticFiles, exportZip } from '@openfolio/exporters';
import JSZip from 'jszip';
import ts from 'typescript';
import path from 'node:path';
import fs from 'node:fs';
import { useStudio } from '../src/store';

describe('document and export invariants', () => {
  it('rejects duplicate block identifiers', () => { const doc = createSampleDocument(); doc.blocks[1].id = doc.blocks[0].id; expect(() => parseDocument(doc)).toThrow('unique'); });
  it('rejects imported CSS selector and accent injection', () => { const doc = createSampleDocument(); doc.blocks[0].id = 'x"]{color:red}'; expect(() => parseDocument(doc)).toThrow('safe block ID'); doc.blocks[0].id = 'safe-id'; doc.blocks[0].style.accent = '#fff;display:none'; expect(() => parseDocument(doc)).toThrow('six digit hex'); });
  it('loads older version-one documents with typography defaults', () => { const old = createSampleDocument() as unknown as Record<string, unknown>; delete old.designPreset; delete old.typography; for (const block of old.blocks as Record<string, unknown>[]) delete block.text; const loaded = parseDocument(old); expect(loaded.designPreset).toBe('classic'); expect(loaded.typography.scale).toBe(1); expect(loaded.blocks.every(block => Object.keys(block.text).length === 0)).toBe(true); });
  it('migrates version-one documents and gives every block a media slot', () => { const old = createSampleDocument() as unknown as Record<string, unknown>; old.version = 1; delete old.assets; for (const block of old.blocks as Record<string, unknown>[]) delete block.media; const loaded = parseDocument(old); expect(loaded.version).toBe(2); expect(loaded.assets).toEqual({}); expect(loaded.blocks.every(block => block.media.assetId === null)).toBe(true); });
  it('renders and bundles section images in static and React exports', async () => { const doc = createSampleDocument(); doc.assets = {}; doc.blocks[0].media.assetId = null; const id = crypto.randomUUID(); const blob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }); doc.assets[id] = { id, name: 'Portrait.png', mime: 'image/png', width: 200, height: 100, size: blob.size }; doc.blocks[0].media = { assetId: id, alt: 'Portrait of the designer', decorative: false, fit: 'cover', placement: 'beside', focalX: 50, focalY: 50 }; expect(exportStaticFiles(doc)['index.html']).toContain(`assets/${id}.png`); expect(exportReactFiles(doc)['src/App.tsx']).toContain('function MediaImage'); const staticZip = await JSZip.loadAsync(await exportZip(doc, { [id]: blob })); expect(await staticZip.file(`assets/${id}.png`)?.async('uint8array')).toEqual(new Uint8Array([137, 80, 78, 71])); const reactZip = await JSZip.loadAsync(await exportReactZip(doc, { [id]: blob })); expect(reactZip.file(`public/assets/${id}.png`)).not.toBeNull(); expect(() => exportStaticFiles({ ...doc, blocks: doc.blocks.map((block, index) => index ? block : { ...block, media: { ...block.media, alt: '' } }) })).toThrow('image description'); });
  it('keeps section IDs unique and omits links to hidden sections', () => { const doc = createSampleDocument(); doc.blocks.push({ ...structuredClone(doc.blocks[2]), id: crypto.randomUUID() }); doc.blocks.find(block => block.type === 'contact')!.visible = false; const html = exportStaticFiles(doc)['index.html']; expect((html.match(/id="projects"/g) ?? [])).toHaveLength(1); expect(html).toContain('id="projects-'); expect(html).not.toContain('href="#contact"'); });
  it('validates text styles and keeps selected-word formatting in both exports', () => { const doc = createSampleDocument(); const hero = doc.blocks[0]; doc.blocks[0] = setElementStyle(setRangeStyle(hero, 'title', 0, 8, { weight: 700, color: '#ff0000', link: 'javascript:alert(1)' }), 'title', { size: 72, font: 'georgia' }); expect(renderBlockHtml(doc.blocks[0])).toContain('font-size:72px'); expect(renderBlockHtml(doc.blocks[0])).toContain('font-weight:700'); expect(renderBlockHtml(doc.blocks[0])).toContain('href="#"'); const staticFiles = exportStaticFiles(doc); expect(staticFiles['index.html']).toContain('font-size:72px'); expect(staticFiles['index.html']).toContain('font-weight:700'); const reactFiles = exportReactFiles(doc); expect(reactFiles['src/portfolio.json']).toContain('"start": 0'); expect(reactFiles['src/App.tsx']).toContain('function Text('); doc.blocks[0].text.title.style.color = '#fff;display:none'; expect(() => parseDocument(doc)).toThrow(); });
  it('rebases and clears marks when text or collections change', () => { const doc = createSampleDocument(); const hero = setRangeStyle(doc.blocks[0], 'title', 9, 16, { italic: true }); const edited = replaceFieldText(hero, 'title', 'New ' + String(hero.content.title)); expect(edited.text.title.marks[0]).toMatchObject({ start: 13, end: 20 }); expect(textSegments(edited.content.title, edited.text.title.marks).some(part => part.style.italic)).toBe(true); expect(clearRangeStyle(edited, 'title', 13, 20).text.title.marks).toHaveLength(0); expect(rebaseMarks('hello', 'hello!', [{ start: 0, end: 5, style: { weight: 700 } }])).toHaveLength(1); const projects = doc.blocks[2]; projects.text['items.1.title'] = { style: { size: 30 }, marks: [] }; expect(removeCollectionEntry(projects, 'items', 0).text['items.0.title'].style.size).toBe(30); });
  it('keeps removed links removed after save and reload', () => { const doc = createSampleDocument(); doc.blocks[0] = setRangeStyle(doc.blocks[0], 'title', 0, 8, { link: 'https://example.com' }); doc.blocks[0] = setRangeStyle(doc.blocks[0], 'title', 0, 8, { link: '' }); const loaded = parseDocument(JSON.parse(JSON.stringify(doc))); expect(renderBlockHtml(loaded.blocks[0])).not.toContain('href="https://example.com"'); });
  it('exports complete design presets and responsive portfolio CSS', () => { const doc = createSampleDocument(); doc.designPreset = 'gallery'; doc.typography.scale = 1.1; const files = exportStaticFiles(doc); expect(files['index.html']).toContain('data-design="gallery"'); expect(files['styles.css']).toContain('data-design="gallery"'); expect(files['styles.css']).toContain('@container(max-width:700px)'); expect(files['styles.css']).toContain('--pf-type-scale:1.1'); expect(exportReactFiles(doc)['src/App.tsx']).toContain('data-design={portfolioDoc.designPreset'); });
  it('previews designs without a history step and applies saved brand styles with undo', () => { const studio = useStudio.getState(); const before = studio.document; const history = studio.history.length; studio.setPreviewDesign('gallery'); expect(useStudio.getState().history).toHaveLength(history); expect(useStudio.getState().document.designPreset).toBe(before.designPreset); studio.saveBrand('Test brand'); const brand = useStudio.getState().savedBrands.at(-1)!; studio.commit(doc => ({ ...doc, designPreset: 'developer' })); studio.applyBrand(brand.id); expect(useStudio.getState().document.designPreset).toBe(before.designPreset); useStudio.getState().undo(); expect(useStudio.getState().document.designPreset).toBe('developer'); useStudio.getState().deleteBrand(brand.id); useStudio.getState().setPreviewDesign(null); });
  it('applies layout mode and breakpoint overrides', () => { const block = createSampleDocument().blocks[1]; expect(visualLayout(block, 'desktop').columns).toBe(3); block.responsive.tablet = { mode: 'bento', columns: 2, align: 'center' }; expect(visualLayout(block, 'tablet')).toMatchObject({ columns: 2, bentoSpan: 2, justify: 'center' }); expect(visualLayout(block, 'mobile').columns).toBe(3); });
  it('reorders layers in one undo step', () => { const before = useStudio.getState().document.blocks.map(block => block.id); const historyLength = useStudio.getState().history.length; useStudio.getState().reorderBlock(before[0], before[2]); expect(useStudio.getState().document.blocks.map(block => block.id).slice(0, 3)).toEqual([before[1], before[2], before[0]]); expect(useStudio.getState().history).toHaveLength(historyLength + 1); useStudio.getState().undo(); expect(useStudio.getState().document.blocks.map(block => block.id)).toEqual(before); });
  it('keeps locked layers unchanged until unlocked', () => { const id = useStudio.getState().document.blocks[0].id; useStudio.getState().updateBlock(id, block => ({ ...block, locked: true })); const before = useStudio.getState().document.blocks.map(block => block.id); useStudio.getState().reorderBlock(id, before[2]); useStudio.getState().removeBlock(id); useStudio.getState().updateBlock(id, block => ({ ...block, name: 'Changed' })); expect(useStudio.getState().document.blocks.map(block => block.id)).toEqual(before); expect(useStudio.getState().document.blocks[0].name).not.toBe('Changed'); useStudio.getState().updateBlock(id, block => ({ ...block, locked: false })); });
  it('escapes portfolio text and keeps custom content sandboxed', () => { const doc = createSampleDocument(); doc.blocks[0].content.title = '<img src=x onerror=alert(1)>'; expect(renderBlockHtml(doc.blocks[0])).toContain('&lt;img'); const custom = doc.blocks[0]; custom.type = 'custom'; custom.content = { title: 'Custom', html: '<script>alert(1)</script>' }; const html = renderBlockHtml(custom); expect(html).toContain('sandbox=""'); expect(html).toContain('default-src'); expect(html).not.toContain('<script>'); });
  it('produces deterministic files and a real ZIP with the starter portrait', async () => { const doc = createSampleDocument(); const portrait = new Blob([new Uint8Array(fs.readFileSync(path.resolve('public/sample-portrait.png')))], { type: 'image/png' }); expect(exportStaticFiles(doc)).toEqual(exportStaticFiles(doc)); expect(exportSingleHtml(doc, () => 'data:image/png;base64,AA==')).toContain('<style>'); const zip = await JSZip.loadAsync(await exportZip(doc, { [SAMPLE_PORTRAIT_ID]: portrait })); expect(Object.keys(zip.files).sort()).toEqual([`assets/${SAMPLE_PORTRAIT_ID}.png`, 'assets/', 'index.html', 'script.js', 'styles.css'].sort()); expect(await zip.file('index.html')!.async('string')).toContain(doc.title); });
  it('adds the starter portrait to untouched saved demos and supports linked text blocks', () => { const doc = createSampleDocument(); delete doc.assets[SAMPLE_PORTRAIT_ID]; doc.blocks[0].media.assetId = null; const upgraded = withStarterPortrait(doc); expect(upgraded.blocks[0].media.assetId).toBe(SAMPLE_PORTRAIT_ID); const story = newBlock('text'); story.content.body = 'Read the story'; story.text.body = { style: {}, marks: [{ start: 0, end: 14, style: { link: 'https://example.com' } }] }; expect(renderBlockHtml(story)).toContain('href="https://example.com"'); expect(exportReactFiles({ ...upgraded, blocks: [...upgraded.blocks, story] })['src/App.tsx']).toContain("case 'text'"); });
  it('keeps the fictional portrait out of imported resumes and gives presets distinct compositions', () => { const imported = importResumeJson(JSON.stringify({ basics: { name: 'Taylor Example' } })); expect(imported.blocks[0].media.assetId).toBeNull(); expect(imported.assets[SAMPLE_PORTRAIT_ID]).toBeUndefined(); expect(designCompositionCss).toContain('[data-design="editorial"] .pf-hero .pf-media-content'); expect(designCompositionCss).toContain('[data-design="gallery"] .pf-hero .pf-media-side'); expect(designCompositionCss).toContain('[data-design="developer"] .pf-project{display:grid'); });
  it('ships seven paired themes with readable body text', () => { expect(themes).toHaveLength(7); for (const theme of themes) for (const mode of ['light', 'dark'] as const) expect(contrastRatio(theme[mode].foreground, theme[mode].background)).toBeGreaterThanOrEqual(4.5); });
  it('keeps composed content editable and consistent in both exports', () => {
    const doc = createShowcaseDocument();
    const composition = doc.blocks.find(block => block.type === 'composition')!;
    expect(composition.content.items).toHaveLength(6);
    const html = exportStaticFiles(doc)['index.html'];
    expect(html).toContain('id="projects"');
    expect(html).toContain('pf-composition-grid');
    expect(html).toContain('pf-compose-art');
    expect(html).toContain('Portrait of Alex Morgan');
    expect(exportStaticFiles(doc)['styles.css']).toContain('--pf-item-mobile-span');
    const react = exportReactFiles(doc);
    expect(react['src/App.tsx']).toContain("case 'composition'");
    expect(react['src/portfolio.json']).toContain('Building with both sides of the brain.');
    expect(react['src/styles.css']).toContain('.pf-compose-art');
  });
  it('validates composed media and preserves formatted text while reordering', () => {
    const doc = createSampleDocument();
    const block = newBlock('composition');
    const first = newCompositionItem('text'), second = newCompositionItem('card');
    block.content.items = [first, second];
    block.text['items.1.title'] = { style: { color: '#ff0000' }, marks: [] };
    doc.blocks.push(block);
    const previous = useStudio.getState().document;
    useStudio.getState().replaceDocument(doc);
    useStudio.getState().reorderCompositionItem(block.id, second.id, first.id);
    const reordered = useStudio.getState().document.blocks.at(-1)!;
    expect((reordered.content.items as { id: string }[]).map(item => item.id)).toEqual([second.id, first.id]);
    expect(reordered.text['items.0.title'].style.color).toBe('#ff0000');
    useStudio.getState().undo();
    expect((useStudio.getState().document.blocks.at(-1)!.content.items as { id: string }[])[0].id).toBe(first.id);
    useStudio.getState().replaceDocument(previous);
    (block.content.items as { assetId: string | null }[])[0].assetId = crypto.randomUUID();
    expect(() => parseDocument(doc)).toThrow('Missing image asset');
  });
  it('restricts video embeds and exports native expandable details', () => {
    expect(safeVideoEmbed('https://youtu.be/-GjBe9KgMXc')).toBe('https://www.youtube-nocookie.com/embed/-GjBe9KgMXc');
    expect(safeVideoEmbed('https://vimeo.com/12345678')).toBe('https://player.vimeo.com/video/12345678');
    expect(safeVideoEmbed('https://evil.example/video/12345678')).toBeNull();
    expect(safeVideoEmbed('javascript:alert(1)')).toBeNull();
    const doc = createShowcaseDocument();
    const html = exportStaticFiles(doc)['index.html'];
    expect(html).toContain('<details class="pf-compose-details">');
    expect(html).toContain('<summary>');
    expect(exportReactFiles(doc)['src/App.tsx']).toContain('function videoEmbed(');
  });
  it('exports case studies and tracks system appearance', () => { const doc = createSampleDocument(); doc.colorMode = 'system'; const files = exportStaticFiles(doc); expect(files['index.html']).toContain('data-case-index="0"'); expect(files['script.js']).toContain('showModal()'); expect(files['styles.css']).toContain('prefers-color-scheme:dark'); });
  it('exports editable React source with valid TSX syntax', () => { const files = exportReactFiles(createSampleDocument()); expect(files['src/App.tsx']).not.toContain('dangerouslySetInnerHTML'); expect(files['src/portfolio.json']).toContain('Alex Morgan'); const result = ts.transpileModule(files['src/App.tsx'], { fileName: 'App.tsx', reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext } }); expect(result.diagnostics?.filter(d => d.category === ts.DiagnosticCategory.Error)).toEqual([]); });
  it('typechecks the generated React project', () => {
    const files = exportReactFiles(createSampleDocument());
    const workspace = path.resolve(process.cwd());
    const root = fs.mkdtempSync(path.join(workspace, 'node_modules', '.openfolio-export-test-'));
    try {
      for (const [name, value] of Object.entries(files)) {
        const target = path.resolve(root, name);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, value);
      }
      const config = JSON.parse(files['tsconfig.json']) as { compilerOptions: Record<string, unknown> };
      const options = ts.convertCompilerOptionsFromJson(config.compilerOptions, root).options;
      const program = ts.createProgram([path.join(root, 'src/App.tsx'), path.join(root, 'src/main.tsx')], options);
      const errors = ts.getPreEmitDiagnostics(program).filter(diagnostic => diagnostic.category === ts.DiagnosticCategory.Error);
      expect(errors.map(error => ts.flattenDiagnosticMessageText(error.messageText, '\n'))).toEqual([]);
    } finally {
      if (!path.resolve(root).startsWith(workspace + path.sep)) throw new Error('Unsafe export test cleanup path');
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
