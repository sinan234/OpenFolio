import {useState} from 'react';
import {roles,type PortfolioDocument} from '@openfolio/schema';
import {contrastRatio,getTheme} from '@openfolio/themes';
import {useStudio} from './store';
import {getImage} from './media';

export function mode(d:PortfolioDocument){
  return d.colorMode==='system'?window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light':d.colorMode;
}
export function tokens(d:PortfolioDocument,m=mode(d)){return {...getTheme(d.theme)[m],...d.palette?.[m]}}
const hex=(ns:number[])=>'#'+ns.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
export function parseColor(value:string){
  if(/^#[a-f0-9]{6}$/i.test(value))return value;
  const match=/^(rgb|hsl)\(\s*(\d+)[, ]+\s*(\d+)%?[, ]+\s*(\d+)%?\s*\)$/i.exec(value);
  if(!match)return;
  const [h,s,l]=match.slice(2).map(Number);
  if(match[1].toLowerCase()==='rgb')return Math.max(h,s,l)<=255?hex([h,s,l]):undefined;
  if(h>360||s>100||l>100)return;
  return hex([0,8,4].map(n=>{const k=(n+h/30)%12;return 255*(l/100-s/100*Math.min(l/100,1-l/100)*Math.max(-1,Math.min(k-3,9-k,1)))}));
}
let recent:string[]=[];
export function Color({label,value,onChange,link=false,colors}:{label:string;value:string;onChange:(v:string)=>void;link?:boolean;colors?:ReturnType<typeof tokens>}){
  const doc=useStudio(s=>s.document),t=colors||tokens(doc);
  const current=value.startsWith('#')?value:String(t[value as keyof typeof t]);
  const [extra,set]=useState<string[]>([]),[error,fail]=useState('');
  function apply(c:string){
    if(c.startsWith('#'))recent=[c,...recent.filter(x=>x!==c)].slice(0,8);
    fail('');onChange(c);
  }
  async function extract(id:string){
    try{
      const blob=await getImage(id);if(!blob)throw Error();
      const img=await createImageBitmap(blob),canvas=document.createElement('canvas');
      canvas.width=canvas.height=32;const ctx=canvas.getContext('2d')!;
      ctx.drawImage(img,0,0,32,32);img.close();
      const data=ctx.getImageData(0,0,32,32).data,hist=new Map<string,number>();
      for(let i=0;i<data.length;i+=4)if(data[i+3]>150){
        const c=hex([data[i],data[i+1],data[i+2]].map(x=>Math.min(255,Math.round(x/32)*32)));
        hist.set(c,(hist.get(c)||0)+1);
      }
      set([...hist].sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]));
    }catch{fail('Could not sample this image.')}
  }
  const eye=(window as unknown as {EyeDropper?:new()=>{open:()=>Promise<{sRGBHex:string}>}}).EyeDropper;
  return <details className="color-picker"><summary><i style={{background:current}}/>{label}<small>{value}</small></summary>
    <div className="edit-row"><input type="color" aria-label={label} value={current} onChange={e=>apply(e.target.value)}/>
    <input key={current} aria-label="HEX, RGB or HSL" defaultValue={current} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}} onBlur={e=>{const c=parseColor(e.target.value);if(!c)fail('Use #rrggbb, rgb() or hsl()');else if(c!==current)apply(c)}}/></div>
    <small>HEX · RGB · HSL</small>
    <div className="swatches">{roles.map(r=><button key={r} title={link?'Link to '+r:r} style={{background:t[r]}} onClick={()=>apply(link?r:t[r])}/>)}</div>
    {eye&&<button onClick={async()=>{try{apply((await new eye().open()).sRGBHex)}catch{ /* cancelled */ }}}>Eyedropper</button>}
    {!!Object.keys(doc.assets).length&&<select aria-label="Sample image" value="" onChange={e=>void extract(e.target.value)}><option value="" disabled>Sample image…</option>{Object.values(doc.assets).map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>}
    {[extra,recent].map((list,i)=>list.length>0&&<div key={i}><small>{i?'Recent':'From image'}</small><div className="swatches">{list.map(c=><button key={c} title={c} style={{background:c}} onClick={()=>apply(c)}/>)}</div></div>)}
    {error&&<span role="alert">{error}</span>}
  </details>
}
export function Palette(){
  const s=useStudio(),d=s.document,m=mode(d),t=tokens(d);
  return <details className="edit-panel"><summary>Site colours · {m}</summary>
    <p>Use the site mode switch to edit each palette. Save it with your brand style.</p>
    {roles.map(r=><Color key={r} label={r} value={t[r]} onChange={v=>s.commit(doc=>{doc.palette={...doc.palette,[m]:{...doc.palette?.[m],[r]:v}};return doc})}/>)}
    <p>Text on page {contrastRatio(t.foreground,t.background).toFixed(2)}:1 · Button {contrastRatio(t.accentText,t.accent).toFixed(2)}:1</p>
    <button onClick={()=>s.commit(doc=>{delete doc.palette?.[m];return doc})}>Restore theme colours</button>
  </details>
}
