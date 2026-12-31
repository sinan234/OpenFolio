import { useState, type DragEvent } from 'react';
import { Outline } from '../../ElementPanel';
import { ArrowDown, ArrowUp, Command, Eye, EyeOff, Layers3, LayoutGrid, Palette, Plus, Search, Sparkles } from 'lucide-react';
import { blockCatalog } from '@openfolio/blocks';
import { useStudio } from '../../store';
import DesignPanel from './DesignPanel';
import './design.css';

export default function LeftPanel({ onOpenInspector }: { onOpenInspector?: () => void }) {
  const studio = useStudio();
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);

  const startDrag = (event: DragEvent<HTMLDivElement>, id: string) => {
    setDragging(id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
  };
  const drop = (event: DragEvent<HTMLDivElement>, targetId: string) => {
    event.preventDefault();
    const sourceId = event.dataTransfer.getData('text/plain') || dragging;
    if (sourceId) studio.reorderBlock(sourceId, targetId);
    setDragging(null);
    setTarget(null);
  };

  return <aside className="left-panel">
    <div className="panel-heading"><div><span className="mini-label">BUILD YOUR STORY</span><h2>Workspace</h2></div><button className="icon-button ui-button" title="Command palette" aria-label="Command palette" onClick={() => window.dispatchEvent(new Event('open-command'))}><Command size={17}/></button></div>
    <div className="panel-tabs">
      <button className={studio.leftTab === 'blocks' ? 'selected' : ''} onClick={() => studio.setLeftTab('blocks')}><LayoutGrid size={15}/> Blocks</button>
      <button className={studio.leftTab === 'layers' ? 'selected' : ''} onClick={() => studio.setLeftTab('layers')}><Layers3 size={15}/> Layers <span>{studio.document.blocks.length}</span></button>
      <button className={studio.leftTab === 'design' ? 'selected' : ''} onClick={() => studio.setLeftTab('design')}><Palette size={15}/> Design</button>
    </div>
    {studio.leftTab === 'blocks' ? <div className="panel-scroll">
      <label className="search-field"><Search size={16}/><input placeholder="Search blocks..." value={query} onChange={event => setQuery(event.target.value)}/><kbd>⌘ K</kbd></label>
      <div className="sidebar-label">PORTFOLIO BLOCKS</div>
      <div className="block-list">{blockCatalog.filter(block => (block.title + ' ' + block.description).toLowerCase().includes(query.toLowerCase())).map(block => <button className="block-item" key={block.type} onClick={() => { studio.addBlock(block.type); onOpenInspector?.(); }}><span className="block-icon">{block.icon}</span><span className="block-copy"><strong>{block.title}</strong><small>{block.description}</small></span><Plus size={16}/></button>)}</div>
      <div className="sidebar-tip"><Sparkles size={17}/><strong>Make it yours</strong><p>Choose a block, then edit its content and appearance in the inspector.</p></div>
    </div> : studio.leftTab === 'layers' ? <div className="panel-scroll">
      <div className="sidebar-label layers-label">PAGE OUTLINE <span>DRAG TO REORDER</span></div>
      <div className="layers-list">{studio.document.blocks.map((block, index) => <div key={block.id}><div
        className={`layer-item ${studio.selectedId === block.id ? 'selected' : ''} ${target === block.id ? 'drop-target' : ''} ${dragging === block.id ? 'dragging' : ''}`}
        draggable={!block.locked}
        onDragStart={event => startDrag(event, block.id)}
        onDragOver={event => { if (dragging && dragging !== block.id) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setTarget(block.id); } }}
        onDragLeave={() => setTarget(current => current === block.id ? null : current)}
        onDrop={event => drop(event, block.id)}
        onDragEnd={() => { setDragging(null); setTarget(null); }}>
        <button className="layer-main" onClick={() => studio.setSelected(block.id)} aria-label={`Select ${block.name}`}><span className="layer-grip" aria-hidden="true">⠿</span><span className="layer-icon">{blockCatalog.find(item => item.type === block.type)?.icon}</span><span>{block.name}</span></button>
        <div className="layer-actions">
          <button title="Move up" aria-label={`Move ${block.name} up`} disabled={block.locked || index === 0} onClick={() => studio.moveBlock(block.id, -1)}><ArrowUp size={13}/></button>
          <button title="Move down" aria-label={`Move ${block.name} down`} disabled={block.locked || index === studio.document.blocks.length - 1} onClick={() => studio.moveBlock(block.id, 1)}><ArrowDown size={13}/></button>
          <button title={block.visible ? 'Hide' : 'Show'} aria-label={`${block.visible ? 'Hide' : 'Show'} ${block.name}`} disabled={block.locked} onClick={() => studio.updateBlock(block.id, current => ({ ...current, visible: !current.visible }))}>{block.visible ? <Eye size={13}/> : <EyeOff size={13}/>}</button>
        </div>
      </div><Outline b={block}/></div>)}</div>
      <div className="layers-hint">Drag layers to reorder. Select one to edit, duplicate, or remove it.</div>
    </div> : <DesignPanel/>}
  </aside>;
}
