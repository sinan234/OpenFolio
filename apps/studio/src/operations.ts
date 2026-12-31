import { layers, visual, type Layer } from '@openfolio/blocks';
import { type PortfolioBlock as Block, type Visual, type CompositionItem, newBlock, newCompositionItem } from '@openfolio/schema';
import { fieldValue, removeCollectionEntry } from '@openfolio/typography';
import { useStudio } from './store';

export function pick(b:Block, l?:Layer, extend=false){
  const s=useStudio.getState();
  const group=l&&b.elements?.[l.key]?.group;
  const keys=extend && s.selectedId===b.id ? s.elementKeys : [];
  const next=!l?[]:keys.includes(l.key)?keys.filter(k=>k!==l.key):[...new Set([...keys,l.key,...Object.keys(b.elements||{}).filter(k=>group && b.elements?.[k]?.group===group)])];
  const item=l && (l.parent||l.key).match(/^item-(.+)$/);
  useStudio.setState({selectedId:b.id,elementKeys:next,selectedItemId:item?.[1]??null,selectedTextPath:l?.path??null,inspectorTab:'content'});
}
export function hit(b:Block,target:HTMLElement){
  const all=layers(b);
  for(let el:HTMLElement|null=target;el&&!el.matches('.canvas-block');el=el.parentElement){
    const found=all.find(l=>el!.matches(l.selector));
    if(found)return found;
  }
}
export function change(b:Block, keys:string[], patch:Partial<NonNullable<Block['elements']>[string]>){
  useStudio.getState().updateBlock(b.id,current=>{
    const elements={...current.elements};
    for(const k of keys)elements[k]={...elements[k],...patch};
    return {...current,elements};
  });
}
export function style(b:Block,keys:string[],patch:Visual|((v:Visual)=>Visual)){
  const s=useStudio.getState(),bp=s.breakpoint;
  s.updateBlock(b.id,c=>{
    const elements={...c.elements};
    for(const k of keys){
      const e=elements[k];
      if(e?.locked)continue;
      const delta=typeof patch==='function'?patch(visual(c,k,bp)):patch;
      elements[k]={...e,[bp]:{...e?.[bp],...delta}};
    }
    return {...c,elements};
  });
}
export function move(b:Block,l:Layer,delta:number,target?:Layer){
  const s=useStudio.getState();
  if(b.locked||b.elements?.[l.key]?.locked)return;
  if(target&&l.list&&l.list===target.list&&target.index!=null&&l.index!=null)delta=target.index-l.index;
  if(l.list && l.index!=null){
    const list=b.content[l.list] as CompositionItem[],j=l.index+delta,i=l.index;
    if(!list[j])return;
    if(b.type==='composition'){
      if(target)s.reorderCompositionItem(b.id,list[i].id,list[j].id);
      else s.reorderCompositionItem(b.id,list[Math.max(i,j)].id,list[Math.min(i,j)].id);
      return;
    }
    const swap=(key:string)=>{
      const [prefix,n,...rest]=key.split('.');
      return prefix===l.list?[prefix,Number(n)===i?j:Number(n)===j?i:n,...rest].join('.'):key;
    };
    s.updateBlock(b.id,c=>{
      const arr=c.content[l.list!] as unknown[];
      [arr[i],arr[j]]=[arr[j],arr[i]];
      c.text=Object.fromEntries(Object.entries(c.text).map(([k,v])=>[swap(k),v]));
      c.elements=Object.fromEntries(Object.entries(c.elements||{}).map(([k,v])=>[swap(k),v]));
      return c;
    });
    useStudio.setState({elementKeys:[swap(l.key)]});
    return;
  }
  const parent=document.querySelector('[data-block-id="'+b.id+'"] '+l.selector)?.parentElement;
  if(!parent)return;
  if(l.key==='portrait'){style(b,[l.key],{order:delta<0?-1:1});return}
  const hero=['eyebrow','title','role','bio','actions'];
  const siblings=layers(b).filter(row=>b.type==='hero'&&hero.includes(l.key)?hero.includes(row.key):Array.from(parent.children).some(n=>n.matches(row.selector)))
    .sort((a,d)=>(visual(b,a.key,s.breakpoint).order||0)-(visual(b,d.key,s.breakpoint).order||0));
  const i=siblings.findIndex(r=>r.key===l.key),j=target?siblings.findIndex(r=>r.key===target.key):i+delta;
  if(i<0||!siblings[j]||i===j)return;
  [siblings[i],siblings[j]]=[siblings[j],siblings[i]];
  s.updateBlock(b.id,c=>{
    const map=c.elements??={};
    siblings.forEach(({key},order)=>{const e=map[key]??={}; e[s.breakpoint]={...e[s.breakpoint],order};});
    return c;
  });
}
export function transfer(b:Block,id:string,to:Block,before?:string,copy=false){
  const s=useStudio.getState();
  if(b.locked||to.locked||b.type!=='composition'||to.type!=='composition'||b.elements?.['item-'+id]?.locked)return;
  if(b.id===to.id&&!copy){if(before)s.reorderCompositionItem(b.id,id,before);return}
  const items=b.content.items as CompositionItem[],index=items.findIndex(i=>i.id===id);
  const dest=to.content.items as CompositionItem[];
  if(index<0||dest.length>=60)return;
  const newId=copy||dest.some(i=>i.id===id)?crypto.randomUUID():id;
  const at=dest.findIndex(i=>i.id===before);
  const pos=at<0?dest.length:at;
  s.commit(doc=>{
    const target=doc.blocks.find(t=>t.id===to.id)!;
    (target.content.items as CompositionItem[]).splice(pos,0,{...items[index],id:newId});
    const text:Block['text']={};
    for(const [k,v] of Object.entries(target.text)){
      const n=Number(k.split('.')[1]);
      text[k.startsWith('items.')&&n>=pos?k.replace('items.'+n+'.','items.'+(n+1)+'.'):k]=v;
    }
    for(const [k,v] of Object.entries(b.text))if(k.startsWith('items.'+index+'.'))text[k.replace('items.'+index+'.','items.'+pos+'.')]=v;
    target.text=text;
    for(const [k,v] of Object.entries(b.elements||{}))if(k.startsWith('item-'+id))(target.elements??={})[k.replace(id,newId)]={...v,group:undefined};
    if(!copy)doc.blocks=doc.blocks.map(t=>t.id===b.id?removeCollectionEntry(t,'items',index):t);
    return doc;
  });
  const updated=useStudio.getState().document.blocks.find(t=>t.id===to.id)!;
  pick(updated,layers(updated).find(t=>t.key==='item-'+newId));
}
export function duplicate(b:Block,l:Layer){
  const s=useStudio.getState();
  if(l.key.startsWith('item-')&&!l.parent)return transfer(b,l.key.slice(5),b,undefined,true);
  if(l.list && l.index!=null){
    s.updateBlock(b.id,c=>{
      const list=c.content[l.list!] as unknown[],n=list.length;
      list.push(structuredClone(list[l.index!]));
      for(const map of [c.text,c.elements||{}])for(const [k,v] of Object.entries(map))if(k===l.key||k.startsWith(l.key+'.'))Object.assign(map,{[k.replace(l.key,l.list+'.'+n)]:structuredClone(v)});
      return c;
    });
    return;
  }
  const section=newBlock('composition'),button=l.key==='primary'||l.key==='secondary';
  const item=newCompositionItem(button?'button':l.key==='portrait'?'image':'text');
  item.title=(l.path?fieldValue(b,l.path):String(b.content[l.key+'Label']||l.label)).slice(0,500);
  item.url=String(b.content[l.key+'Url']||'').slice(0,2048);
  item.body=item.eyebrow='';
  if(item.kind==='image'){item.assetId=b.media.assetId;item.alt=b.media.alt}
  section.content={title:'',eyebrow:'',items:[item],anchor:'copy'};
  if(l.path&&b.text[l.path])section.text['items.0.title']=b.text[l.path];
  section.elements={['item-'+item.id+(l.path?'.title':'')]:b.elements?.[l.key]||{}};
  s.commit(doc=>{doc.blocks.splice(doc.blocks.findIndex(t=>t.id===b.id)+1,0,section);return doc});
  pick(section,layers(section)[0]);
}
