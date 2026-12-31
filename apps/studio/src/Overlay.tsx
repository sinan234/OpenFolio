import {useLayoutEffect,useState,useRef,type PointerEvent} from 'react';
import {Move,ArrowUp,ArrowDown,Copy,Settings2,X,Type,Plus,Palette} from 'lucide-react';
import {layers,visual} from '@openfolio/blocks';
import {useStudio} from './store';
import {move,pick,style,duplicate} from './operations';
import './visual.css';

const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function Overlay({zoom,inspect,format}:{zoom:number;inspect:()=>void;format:()=>void}){
  const s=useStudio(),b=s.document.blocks.find(i=>i.id===s.selectedId),keys=s.elementKeys;
  const l=b&&layers(b).find(i=>i.key===keys[0]);
  const [rect,set]=useState<DOMRect>(), [hint,say]=useState('');
  const ref=useRef<HTMLElement|null>(null);
  useLayoutEffect(()=>{
    const panel=document.querySelector('.canvas-scroll');
    if(!panel||!b||!l||b.locked){set(undefined);return}
    const update=()=>{
      const node=document.querySelector<HTMLElement>('[data-block-id="'+b.id+'"] '+l.selector);
      ref.current=node;
      const r=node?.getBoundingClientRect(),p=panel.getBoundingClientRect();
      set(r&&r.width&&r.bottom>p.top&&r.top<p.bottom&&r.left<p.right&&r.right>p.left?r:undefined);
    };
    const ro=new ResizeObserver(update);
    update();ro.observe(panel);if(ref.current)ro.observe(ref.current);
    const frame=panel.querySelector('.canvas-frame');if(frame)ro.observe(frame);
    panel.addEventListener('scroll',update);window.addEventListener('resize',update);
    const key=(e:KeyboardEvent)=>{
      if(!ref.current?.getClientRects().length||document.querySelector('.modal-backdrop,.text-popover'))return;
      if((e.target as Element)?.closest('input,textarea,select,button,[contenteditable=true],.modal-card,.text-popover,dialog'))return;
      if(e.key==='Escape'){pick(b);return}
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      const n=e.shiftKey?10:1;
      style(b,keys,v=>({x:clamp((v.x||0)+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),-3000,3000),y:clamp((v.y||0)+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0),-3000,3000)}));
    };
    window.addEventListener('keydown',key);
    return ()=>{ro.disconnect();panel.removeEventListener('scroll',update);window.removeEventListener('resize',update);window.removeEventListener('keydown',key)};
  },[b,l?.key,keys,zoom,s.breakpoint,s.previewDesign]);
  if(!rect||!b||!l||b.elements?.[l.key]?.locked)return null;
  const drag=(e:PointerEvent<HTMLButtonElement>,mode:string)=>{
    const node=ref.current;if(!node)return;
    e.preventDefault();const handle=e.currentTarget;handle.setPointerCapture(e.pointerId);
    const parent=node.parentElement!.getBoundingClientRect(),old=node.style.cssText;
    const v=visual(b,l.key,s.breakpoint);
    let dx=0,dy=0,w=0,h=0,touched=false;
    const resize=mode!=='move';
    handle.onpointermove=event=>{
      dx=event.clientX-e.clientX;dy=event.clientY-e.clientY;touched=true;
      const snap=(diff:number)=>Math.abs(diff)<5;
      const cx=parent.left+(parent.width-rect.width)/2-rect.left;
      if(!resize&&!event.altKey){
        for(const x of [cx,parent.left-rect.left,parent.right-rect.right])if(snap(dx-x))dx=x;
        for(const y of [parent.top-rect.top,parent.bottom-rect.bottom])if(snap(dy-y))dy=y;
      }
      dx=Math.round(dx/zoom);dy=Math.round(dy/zoom);
      if(resize){
        const basis=getComputedStyle(node.parentElement!).display==='grid'?rect.width*100/(v.width||100):parent.width;
        w=clamp(Math.round((rect.width+dx*zoom*(mode.includes('w')?-1:1))*100/basis),1,100);
        h=clamp(Math.round(rect.height/zoom+dy*(mode.includes('n')?-1:1)),1,3000);
        node.style.setProperty('width',w+'%','important');
        if(mode.length===2)node.style.setProperty('height',h+'px','important');
        say(w+'%'+(mode.length===2?' × '+h+' px':''));
      }
      if(!resize||mode.includes('w')||mode.includes('n')){
        if(resize){if(!mode.includes('w'))dx=0;if(!mode.includes('n'))dy=0}
        node.style.setProperty('translate',((v.x||0)+dx)+'px '+((v.y||0)+dy)+'px','important');
        if(!resize)say('X '+((v.x||0)+dx)+' · Y '+((v.y||0)+dy));
      }else dx=dy=0;
      set(node.getBoundingClientRect());
    };
    handle.onpointerup=handle.onpointercancel=event=>{
      node.style.cssText=old;handle.onpointermove=handle.onpointerup=handle.onpointercancel=null;say('');
      if(!touched||event.type==='pointercancel'){set(rect);return}
      style(b,keys,p=>({...resize&&{width:w,...mode.length===2&&{height:h}},x:clamp((p.x||0)+dx,-3000,3000),y:clamp((p.y||0)+dy,-3000,3000)}));
    };
  };
  const bounds=document.querySelector('.canvas-scroll')!.getBoundingClientRect();
  const width=Math.min(bounds.width-12,332);
  return <>
    {keys.slice(1).map(key=>{
      const row=layers(b).find(t=>t.key===key);
      const r=row&&document.querySelector('[data-block-id="'+b.id+'"] '+row.selector)?.getBoundingClientRect();
      return r?<div key={key} className="edit-box" style={{left:r.left,top:r.top,width:r.width,height:r.height}}/>:null;
    })}
    <div className="edit-box" style={{left:rect.left,top:rect.top,width:rect.width,height:rect.height}}>
      {['nw','ne','sw','se','e','w'].map(pos=><button key={pos} className={pos} aria-label={'Resize '+pos} onPointerDown={e=>drag(e,pos)}/>)}
      {hint&&<><output>{hint}</output><i/><b/></>}
    </div>
    <div className="edit-bar" style={{maxWidth:width,left:clamp(rect.left,bounds.left+4,bounds.right-width-4),top:clamp(rect.top-45,bounds.top+3,bounds.bottom-44)}}>
      <button title="Move · hold Alt to bypass snapping" onPointerDown={e=>drag(e,'move')}><Move/></button>
      <button title="Move earlier" onClick={()=>move(b,l,-1)}><ArrowUp/></button>
      <button title="Move later" onClick={()=>move(b,l,1)}><ArrowDown/></button>
      {l.path&&<button title="Typography" onClick={format}><Type/></button>}
      <button title="Appearance" onClick={()=>{inspect();requestAnimationFrame(()=>{const panel=document.querySelector<HTMLDetailsElement>('.visual-paint');if(panel){panel.open=true;panel.scrollIntoView({block:'nearest'})}})}}><Palette/></button>
      <button title="Duplicate" onClick={()=>duplicate(b,l)}><Copy/></button>
      <button title="Add composed section" onClick={()=>{if(b.type==='composition')pick(b);else s.addBlock('composition');inspect()}}><Plus/></button>
      <button title="Inspect element" onClick={inspect}><Settings2/></button>
      <button title="Select section" onClick={()=>pick(b)}><X/></button>
    </div>
  </>;
}
