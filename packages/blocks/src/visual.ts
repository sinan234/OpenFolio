import type { PortfolioBlock as Block, PortfolioDocument, Breakpoint, Visual } from '@openfolio/schema';
import { editableTextPaths } from '@openfolio/typography';

export type Layer = { key:string; label:string; selector:string; path?:string; list?:string; index?:number; parent?:string };
export function layers(b:Block) {
  const rows:Layer[]=[];
  const add=(key:string,label:string,selector:string,parent?:string)=>rows.push({key,label,selector,parent});
  if(b.media.assetId || b.type==='image') add('portrait','Image',b.type==='image'||b.type==='gallery'?'.pf-image-figure':'.pf-media-side');
  const collection=b.type==='skills'?'groups':b.type==='contact'?'links':'items';
  const entries=b.content[collection];
  const grid:Record<string,string>={stats:'.pf-stat-grid',projects:'.pf-project-grid',skills:'.pf-skills-grid',timeline:'.pf-timeline',gallery:'.pf-gallery-grid',composition:'.pf-composition-grid',contact:'.pf-contact-footer>div'};
  if(grid[b.type] && Array.isArray(entries)) entries.forEach((entry,i)=>{
    const key=b.type==='composition'?'item-'+entry.id:collection+'.'+i;
    const selector=grid[b.type]+'>:nth-child('+(i+1)+')';
    rows.push({key,selector,label:String(entry?.title||entry?.role||entry?.name||entry?.label||entry?.kind||'Image '+(i+1)),list:collection,index:i});
    if(entry?.imageId||entry?.assetId) add(key+'.image','Cover image',selector+' img',key);
    if(b.type==='skills' && Array.isArray(entry?.items)) entry.items.forEach((name:unknown,j:number)=>add(key+'.tag'+j,String(name),selector+' .pf-skill-tags>span:nth-child('+(j+1)+')',key));
  });
  for(const {path} of editableTextPaths(b)){
    const parts=path.split('.');
    const parent=rows.find(l=>l.list===parts[0] && l.index===Number(parts[1]));
    if(parent && b.type==='composition' && ['button','shape'].includes(String((entries as {kind:string}[])[parent.index!].kind)))continue;
    const key=parent?parent.key+'.'+parts[2]:path;
    if(!/^[\w.-]+$/.test(path))continue;
    rows.push({key,path,parent:parent?.key,label:path==='title'?'Heading':parts.at(-1)!,selector:path==='eyebrow'?'.pf-eyebrow':'[data-text-path="'+path+'"]'});
  }
  if(b.type==='hero'){
    add('actions','Buttons','.pf-actions');
    add('primary','Primary button','.pf-primary','actions');
    add('secondary','Secondary button','.pf-secondary','actions');
    add('orbit','Decoration','.pf-orbit');
  }
  if(b.type==='contact')add('email','Email','.pf-contact-email');
  return rows;
}

export function visual(b:Block,key:string,bp:Breakpoint):Visual {
  const e=b.elements?.[key];
  const base={...e?.desktop};
  // Fixed offsets from a wide canvas can move content off smaller screens.
  if(bp!=='desktop'){delete base.x; delete base.y; delete base.free; delete base.height;delete base.size}
  return {...base,...e?.[bp]};
}
const names:Record<string,string>={background:'bg',surfaceAlt:'surface-alt',foreground:'fg',accentText:'accent-text'};
const paint=(v:string)=>v.startsWith('#')?v:'var(--pf-'+(names[v]||v)+')';
export function declarations(v:Visual){
  const css:Record<string,string>={};
  for(const k of ['height','maxWidth','padding','margin','radius','size'] as const){
    if(v[k]!=null)css[({maxWidth:'max-width',radius:'border-radius',size:'font-size'} as Record<string,string>)[k]||k]=v[k]+'px';
  }
  if(v.width!=null){css.width=v.width+'%';css['box-sizing']='border-box';if(!v.maxWidth)css['max-width']='100%'}
  if(v.x!=null||v.y!=null)css.translate=(v.x||0)+'px '+(v.y||0)+'px';
  if(v.free||v.z!=null){css.position=v.free?'absolute':'relative';if(v.free)css.inset='0 auto auto 0'}
  if(v.z!=null)css['z-index']=String(v.z);
  if(v.hidden)css.display='none';
  if(v.order!=null)css.order=String(v.order);
  if(v.align){css['text-align']=v.align;css['margin-inline']=v.align==='left'?'0 auto':v.align==='right'?'auto 0':'auto'}
  if(v.opacity!=null)css.opacity=String(v.opacity/100);
  if(v.border!=null)css.border=v.border+'px solid '+paint(v.stroke||'border');
  if(v.ink)css.color=paint(v.ink);
  if(v.fill||v.gradient && v.gradient!=='solid'){
    const start=paint(v.fill||'accent'),end=paint(v.end||'foreground');
    css.background=v.gradient && v.gradient!=='solid'?(v.gradient==='linear'?'linear-gradient('+(v.angle??120)+'deg,':'radial-gradient(circle,')+start+','+end+' '+(v.stop??100)+'%)':start;
    if(v.clip){css['background-clip']='text';css.color='transparent'}
  }
  if(v.shadow)css['box-shadow']={none:'none',soft:'0 6px 22px #0002',deep:'0 18px 44px #0005'}[v.shadow];
  if(v.hover && v.hover!=='none')css.transition='scale .2s, transform .2s';
  if(v.customFont)css['font-family']='FolioUpload,sans-serif';
  if(v.underline)css['text-decoration']='underline';
  if(v.fit)css['object-fit']=v.fit;
  if(v.focalX!=null||v.focalY!=null)css['object-position']=(v.focalX??50)+'% '+(v.focalY??50)+'%';
  return Object.entries(css).map(([k,value])=>k+':'+value+'!important;').join('');
}
export function visualCss(doc:PortfolioDocument,preview?:Breakpoint){
  let out=doc.fontData?'@font-face{font-family:FolioUpload;src:url(data:font/woff2;base64,'+doc.fontData+') format("woff2")}':'';
  for(const b of doc.blocks){
    if(!b.elements)continue;
    const root='.pf-site .pf-block[data-block-id="'+b.id+'"] ';
    const all=layers(b);
    function rules(bp:Breakpoint){
      let css='';
      if(b.type==='hero'&&visual(b,'title',bp).order!=null){
        css+=root+'.pf-hero-copy{display:flex;flex-direction:column}'+root+'.pf-hero-bottom,'+root+'.pf-hero-bottom>div:first-child{display:contents}'+root+'.pf-orbit{order:10}';
      }
      for(const l of all){
        if(!b.elements?.[l.key])continue;
        const v=visual(b,l.key,bp),sel=root+l.selector;
        if(l.key==='portrait'&&v.order!=null){
          css+=root+'.pf-media-content{order:0}';
        }else if(v.order!=null && !l.list && !(b.type==='hero'&&!l.parent)){
          css+=root+'*:has(> '+l.selector+'){display:flex;'+(l.parent==='actions'?'':'flex-direction:column')+'}';
        }
        if(v.width!=null&&l.path)css+=sel+'{display:block}';
        if(v.height&&l.key==='portrait')css+=sel+'{min-height:0!important}'+sel+' img{max-height:none!important}';
        if(v.free)css+=root+'>.pf-wrap{position:relative}';
        css+=sel+'{'+declarations(v)+'}';
        if(v.hover && v.hover!=='none')css+='@media(prefers-reduced-motion:no-preference){'+sel+':hover{'+(v.hover==='lift'?'transform:translateY(-5px)':'scale:1.04')+'}}';
        if(l.key==='portrait' && (v.height||v.radius!=null))css+=sel+' img{'+(v.height?'height:100%!important;':'')+'border-radius:inherit!important}';
      }
      return css;
    }
    if(preview)out+=rules(preview);
    else out+='@media(min-width:901px){'+rules('desktop')+'}@media(min-width:701px) and (max-width:900px){'+rules('tablet')+'}@media(max-width:700px){'+rules('mobile')+'}';
  }
  return out;
}
