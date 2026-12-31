import {describe,it,expect} from 'vitest';
import {parseDocument,createSampleDocument,newBlock,newCompositionItem} from '@openfolio/schema';
import {visual,visualCss,renderBlockHtml} from '@openfolio/blocks';
import {exportReactFiles,exportStaticFiles} from '@openfolio/exporters';
import {useStudio} from '../src/store';
import {transfer,style} from '../src/operations';
import {parseColor} from '../src/Palette';

describe('visual editing',()=>{
  it('keeps desktop offsets off small screens and shares styles between exports',()=>{
    const doc=createSampleDocument(),b=doc.blocks[0];
    expect(visualCss(doc)).toBe('');
    b.elements={title:{desktop:{x:350,free:true,width:65,ink:'accent'},mobile:{width:97}}};
    doc.palette={dark:{accent:'#12abcd'}};
    const saved=parseDocument(JSON.parse(JSON.stringify(doc)));
    expect(visual(saved.blocks[0],'title','mobile')).toEqual({width:97,ink:'accent'});
    const css=visualCss(saved);
    expect(css).toContain('translate:350px 0px');
    expect(css).toContain('width:97%');
    for(const sheet of [exportStaticFiles(saved)['styles.css'],exportReactFiles(saved)['src/styles.css']]){
      expect(sheet).toContain(css);
      expect(sheet).toContain('--pf-accent:#12abcd');
      expect(sheet).not.toContain('edit-box');
    }
  });
  it('rejects unsafe styles and malformed font data',()=>{
    const d=createSampleDocument();
    expect(()=>parseDocument({...d,fontData:'bad){}'})).toThrow();
    expect(()=>parseDocument({...d,palette:{dark:{background:'url(file)'}}})).toThrow();
    expect(()=>parseDocument({...d,blocks:[{...d.blocks[0],elements:{title:{desktop:{fill:'red;display:none'}}}}]})).toThrow();
  });
  it('moves an item with its typography and responsive layout, then undoes in one step',()=>{
    const a=newBlock('composition'),b=newBlock('composition'),item=newCompositionItem('card'),other=newCompositionItem('text');
    a.content.items=[item];b.content.items=[other];
    a.text={'items.0.title':{style:{size:34},marks:[]}};
    b.text={'items.0.body':{style:{weight:700},marks:[]}};
    const key='item-'+item.id;
    a.elements={[key]:{mobile:{radius:12}}};
    const s=useStudio.getState();
    s.replaceDocument({...createSampleDocument(),blocks:[a,b]});
    transfer(a,item.id,b,other.id);
    const [src,dest]=useStudio.getState().document.blocks;
    expect(src.content.items).toEqual([]);
    expect(src.elements?.[key]).toBeUndefined();
    expect(dest.elements?.[key].mobile?.radius).toBe(12);
    expect(dest.text['items.0.title'].style.size).toBe(34);
    expect(dest.text['items.1.body'].style.weight).toBe(700);
    s.undo();
    expect(useStudio.getState().document.blocks[0].content.items).toEqual([item]);
  });
  it('honours locks during group edits',()=>{
    const d=createSampleDocument(),b=d.blocks[0];
    b.elements={title:{locked:true}};
    useStudio.getState().replaceDocument(d);
    style(b,['title','bio'],{x:90});
    const updated=useStudio.getState().document.blocks[0];
    expect(visual(updated,'title','desktop').x).toBeUndefined();
    expect(visual(updated,'bio','desktop').x).toBe(90);
  });
  it('converts colour notation and renders only built-in vector paths',()=>{
    expect(parseColor('hsl(120, 100%, 50%)')).toBe('#00ff00');
    expect(parseColor('rgb(255, 0, 128)')).toBe('#ff0080');
    expect(parseColor('rgb(500, 0, 0)')).toBeUndefined();
    const b=newBlock('composition');
    b.content.items=[{...newCompositionItem('shape'),title:'"><script>'}];
    const html=renderBlockHtml(b);
    expect(html).toContain('<svg');
    expect(html).not.toContain('<script>');
  });
});
