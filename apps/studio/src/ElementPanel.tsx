import {useState} from 'react';
import {layers,visual,type Layer} from '@openfolio/blocks';
import type {PortfolioBlock as Block,Visual,CompositionItem} from '@openfolio/schema';
import {fieldValue,replaceFieldText} from '@openfolio/typography';
import {pick,style,change,move,duplicate,transfer} from './operations';
import {useStudio} from './store';
import {Color} from './Palette';
import TextControls from './components/text/TextControls';
import MediaPanel from './components/media/MediaPanel';


let clipboard:{v:Visual;text?:Block['text'][string]['style']}|undefined;
export function Outline({b}:{b:Block}){
  const s=useStudio(),all=layers(b);
  function row(l:Layer){
    const e=b.elements?.[l.key];
    return <div key={l.key} className={'element-row '+(l.parent?'child':'')}
      draggable={!b.locked&&!e?.locked}
      onDragStart={event=>event.dataTransfer.setData('application/x-folio-layer',JSON.stringify([b.id,l.key]))}
      onDragOver={event=>{if(event.dataTransfer.types.includes('application/x-folio-layer'))event.preventDefault()}}
      onDrop={event=>{
        event.preventDefault();
        const raw=event.dataTransfer.getData('application/x-folio-layer');
        if(!raw)return;
        try{
          const [id,key]=JSON.parse(raw);
          const source=s.document.blocks.find(t=>t.id===id);
          if(!source)return;
          const from=layers(source).find(t=>t.key===key);
          if(!from)return;
          if(id===b.id)move(b,from,0,l);
          else if(from.list&&l.list)transfer(source,key.slice(5),b,l.key.slice(5));
        }catch{ return }
      }}>
      <button className={s.selectedId===b.id&&s.elementKeys.includes(l.key)?'active':''} onClick={event=>{
        pick(b,l,event.shiftKey);
        document.querySelector('[data-block-id="'+b.id+'"] '+l.selector)?.scrollIntoView({block:'nearest'});
      }}>{e?.name||l.label}</button>
      <button disabled={b.locked} onClick={()=>change(b,[l.key],{locked:!e?.locked})}>{e?.locked?'Unlock':'Lock'}</button>
      <button disabled={b.locked||e?.locked} onClick={()=>style(b,[l.key],{hidden:!visual(b,l.key,s.breakpoint).hidden})}>{visual(b,l.key,s.breakpoint).hidden?'Show':'Hide'}</button>
    </div>
  }
  return <details className="element-tree"><summary>{all.length} elements</summary>{all.filter(l=>!l.parent).map(l=><div key={l.key}>{row(l)}{all.filter(c=>c.parent===l.key).map(row)}</div>)}</details>
}
export function ElementPanel({b,l}:{b:Block;l:Layer}){
  const s=useStudio(),bp=s.breakpoint,keys=s.elementKeys,e=b.elements?.[l.key],v=visual(b,l.key,bp);
  const [message,notify]=useState('');
  const patch=(p:Visual)=>style(b,keys,p);
  const number=(key:keyof Visual,label:string,min=0,max=3000,unit='px')=><label>{label} {unit}
    <input type="number" min={min} max={max} placeholder="Auto" key={key+String(v[key])} defaultValue={String(v[key]??'')}
      onKeyDown={event=>{if(event.key==='Enter')event.currentTarget.blur()}}
      onBlur={event=>{const input=event.target;if(!input.validity.valid){input.value=String(v[key]??'');return}
        const n=input.value===''?undefined:Number(input.value);if(n!==v[key])patch({[key]:n})}}/></label>;
  const select=(key:keyof Visual,label:string,options:string[])=><label>{label}<select value={String(v[key]??'')} onChange={ev=>patch({[key]:ev.target.value||undefined})}><option value="">Default</option>{options.map(o=><option key={o}>{o}</option>)}</select></label>;
  const color=(k:'fill'|'ink'|'stroke'|'end',label:string,fallback:string)=><Color label={label} value={v[k]||fallback} link onChange={value=>patch({[k]:value})}/>;
  const image=l.key==='portrait'||l.key.endsWith('.image');
  return <aside className="inspector">
    <div className="inspector-heading"><div><button className="ui-button" onClick={()=>pick(b)}>← {b.name}</button><h2 style={{overflowWrap:'anywhere',fontSize:18}}>{keys.length>1?keys.length+' selected':e?.name||l.label}</h2></div></div>
    <div className="inspector-scroll edit-panel" key={bp}>
      <button disabled={b.locked} onClick={()=>change(b,keys,{locked:!e?.locked})}>{e?.locked?'Unlock':'Lock'}</button>
      <fieldset disabled={b.locked||e?.locked}>
      <input aria-label="Element name" maxLength={100} defaultValue={e?.name||l.label} onBlur={ev=>{if(ev.target.value!==(e?.name||l.label))change(b,[l.key],{name:ev.target.value})}}/>
      <div className="edit-row"><button onClick={()=>move(b,l,-1)}>Earlier</button><button onClick={()=>move(b,l,1)}>Later</button><button onClick={()=>duplicate(b,l)}>Duplicate</button></div>
      <div className="edit-row">
      <button onClick={()=>{clipboard={v,text:l.path?b.text[l.path]?.style:undefined};notify('Style copied')}}>Copy style</button>
      <button onClick={()=>{
        if(!clipboard){notify('Copy a style first');return}
        const {x,y,order,hidden,free,...appearance}=clipboard.v;
        s.updateBlock(b.id,c=>{
          for(const key of keys){
            const entry=(c.elements??={})[key]??={};if(entry.locked)continue;
            entry[bp]={...entry[bp],...appearance};
            const path=layers(c).find(t=>t.key===key)?.path;
            if(path&&clipboard?.text)c.text[path]={style:clipboard.text,marks:c.text[path]?.marks||[]};
          }
          return c;
        });notify('Style pasted');
      }}>Paste style</button>
      {keys.length>1&&<button onClick={()=>change(b,keys,{group:e?.group?undefined:crypto.randomUUID()})}>{e?.group?'Ungroup':'Group'}</button>}</div>
      <small role="status">{message}</small>
      {['primary','secondary'].includes(l.key)&&['Label','Url'].map(suffix=><label key={suffix}>{suffix}<input value={String(b.content[l.key+suffix]||'')} onChange={ev=>s.updateBlock(b.id,c=>({...c,content:{...c.content,[l.key+suffix]:ev.target.value}}))}/></label>)}
      {l.path&&<textarea aria-label="Text" rows={3} value={fieldValue(b,l.path)} maxLength={b.type==='composition'?(l.path.endsWith('.title')?500:l.path.endsWith('.eyebrow')?160:5000):undefined} onChange={ev=>s.updateBlock(b.id,c=>replaceFieldText(c,l.path!,ev.target.value))}/>}
      <details open><summary>Layout · {bp}</summary>
      <div className="edit-row"><button className={!v.free?'active':''} onClick={()=>patch({free:false,x:0,y:0})}>Flow</button><button className={v.free?'active':''} onClick={()=>patch({free:true})}>Free</button>
      <button onClick={()=>patch({hidden:!v.hidden})}>{v.hidden?'Show':'Hide'}</button></div>
      <div className="edit-grid">{number('width','Width',1,100,'%')}{number('height','Height',1)}{number('x','X',-3000)}{number('y','Y',-3000)}{number('maxWidth','Max width',1)}{number('z','Depth',-50,100,'')}{number('padding','Padding',0,240)}{number('margin','Margin',-200,300)}{select('align','Align',['left','center','right'])}{l.path&&number('size','Type size',8,160)}</div>
      <button onClick={()=>change(b,keys,{[bp]:undefined})}>Reset {bp} overrides</button>
      </details>
      <details open className="visual-paint"><summary>Appearance</summary>
      {color('ink','Text','foreground')}{color('fill','Fill','surface')}
      {select('gradient','Fill type',['solid','linear','radial'])}
      {v.gradient&&v.gradient!=='solid'&&<>{color('end','End','foreground')}<div className="edit-grid">{number('angle','Angle',0,360,'°')}{number('stop','Stop',0,100,'%')}</div></>}
      {l.path&&<div className="edit-row"><button className={v.clip?'active':''} onClick={()=>patch({clip:!v.clip})}>Fill text</button><button onClick={()=>patch({underline:!v.underline})}>Underline</button></div>}
      <div className="edit-grid">{number('opacity','Opacity',0,100,'%')}{number('radius','Radius',0,500)}{number('border','Border',0,50)}{select('shadow','Shadow',['none','soft','deep'])}</div>
      {color('stroke','Border colour','border')}{select('hover','Hover',['none','lift','grow'])}
      </details>
      {l.path&&<details><summary>Typography & links</summary><TextControls blockId={b.id} path={l.path}/>
      <label>Upload site font · WOFF2 ≤ 500 KB<input type="file" accept=".woff2" onChange={async ev=>{
        const file=ev.target.files?.[0];if(!file)return;
        try{
          if(file.size>500000)throw Error();
          const bytes=await file.arrayBuffer();await new FontFace('Test',bytes).load();
          if(new DataView(bytes).getUint32(0)!==0x774f4632)throw Error();
          const reader=new FileReader();reader.onload=()=>s.commit(d=>({...d,fontData:String(reader.result).split(',')[1]}));reader.readAsDataURL(file);
        }catch{notify('Choose a valid WOFF2 font up to 500 KB.')}
      }}/></label>
      {s.document.fontData&&<button onClick={()=>patch({customFont:!v.customFont})}>{v.customFont?'Use default font':'Use uploaded font'}</button>}</details>}
      {image&&(l.key==='portrait'?<MediaPanel block={b}/>:<>{select('fit','Crop',['cover','contain'])}<div className="edit-grid">{number('focalX','Focus X',0,100,'%')}{number('focalY','Focus Y',0,100,'%')}</div></>)}
      {b.type==='composition'&&s.selectedItemId&&<><select aria-label="Move to section" value="" onChange={ev=>transfer(b,s.selectedItemId!,s.document.blocks.find(t=>t.id===ev.target.value)!)}><option value="" disabled>Move to section…</option>{s.document.blocks.filter(t=>t.type==='composition'&&!t.locked&&t.id!==b.id&&(t.content.items as CompositionItem[]).length<60).map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select><button onClick={()=>{const id=s.selectedItemId;pick(b);s.setSelectedItemId(id)}}>Edit composition</button></>}
      </fieldset>
    </div>
  </aside>;
}
