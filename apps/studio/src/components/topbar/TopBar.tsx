import { useState } from 'react';
import { Check, ChevronDown, Download, History, Monitor, Moon, Plus, Redo2, Smartphone, Sun, Tablet, Undo2 } from 'lucide-react';
import { getTheme, themes } from '@openfolio/themes';
import { useStudio } from '../../store';

type Dialog = 'export' | 'import' | 'history';

export default function TopBar({ openModal }: { openModal: (dialog: Dialog) => void }) {
  const studio = useStudio();
  const [themeOpen, setThemeOpen] = useState(false);
  const updateDocument = (patch: Partial<typeof studio.document>) => studio.commit(doc => ({ ...doc, ...patch }));

  return <header className="topbar">
    <a className="brand-mark" data-app-route href="/" aria-label="OpenFolio home" title="OpenFolio home">✳</a>
    <div className="topbar-project">
      <span className="topbar-kicker">OPENFOLIO / STUDIO</span>
      <input aria-label="Project title" value={studio.document.title} onChange={event => updateDocument({ title: event.target.value || 'Untitled Portfolio' })}/>
    </div>
    <div className="topbar-divider"/>
    <div className="topbar-theme">
      <button className="theme-picker ui-button" aria-label="Select design system" aria-expanded={themeOpen} onClick={() => setThemeOpen(!themeOpen)}>
        <span className="theme-swatch" style={{ background: getTheme(studio.document.theme).dark.accent }}/>
        <span>{getTheme(studio.document.theme).name}</span><ChevronDown size={14}/>
      </button>
      {themeOpen && <div className="theme-menu">{themes.map(theme => <button key={theme.id} className={studio.document.theme === theme.id ? 'chosen' : ''} onClick={() => { updateDocument({ theme: theme.id }); setThemeOpen(false); }}>
        <span className="theme-menu-swatch" style={{ background: theme.dark.background, borderColor: theme.dark.accent }}><i style={{ background: theme.dark.accent }}/></span>
        <span><strong>{theme.name}</strong><small>{theme.dark.description}</small></span>
        {studio.document.theme === theme.id && <Check size={15}/>}
      </button>)}</div>}
    </div>
    <div className="topbar-spacer"/>
    <div className="topbar-group viewport-controls" aria-label="Canvas breakpoint">
      <span className="control-label">CANVAS</span>
      <button className={`top-icon ${studio.breakpoint === 'desktop' ? 'active' : ''}`} aria-label="Desktop viewport" title="Desktop viewport" onClick={() => studio.setBreakpoint('desktop')}><Monitor size={17}/></button>
      <button className={`top-icon ${studio.breakpoint === 'tablet' ? 'active' : ''}`} aria-label="Tablet viewport" title="Tablet viewport" onClick={() => studio.setBreakpoint('tablet')}><Tablet size={17}/></button>
      <button className={`top-icon ${studio.breakpoint === 'mobile' ? 'active' : ''}`} aria-label="Mobile viewport" title="Mobile viewport" onClick={() => studio.setBreakpoint('mobile')}><Smartphone size={17}/></button>
    </div>
    <div className="topbar-divider"/>
    <div className="topbar-group top-mode-controls" aria-label="Portfolio appearance">
      <span className="control-label">SITE</span>
      <button className={`top-icon ${studio.document.colorMode === 'light' ? 'active' : ''}`} title="Light portfolio" aria-label="Light portfolio" onClick={() => updateDocument({ colorMode: 'light' })}><Sun size={17}/></button>
      <button className={`top-icon ${studio.document.colorMode === 'dark' ? 'active' : ''}`} title="Dark portfolio" aria-label="Dark portfolio" onClick={() => updateDocument({ colorMode: 'dark' })}><Moon size={17}/></button>
      <button className={`top-icon top-system ${studio.document.colorMode === 'system' ? 'active' : ''}`} title="System portfolio theme" aria-label="System portfolio theme" onClick={() => updateDocument({ colorMode: 'system' })}>A</button>
    </div>
    <button className="studio-mode-toggle" onClick={() => studio.setStudioMode(studio.studioMode === 'dark' ? 'light' : 'dark')} title={`Switch studio to ${studio.studioMode === 'dark' ? 'light' : 'dark'} mode`} aria-label={`Studio ${studio.studioMode} mode; switch mode`}>
      {studio.studioMode === 'dark' ? <Moon size={16}/> : <Sun size={16}/>}<span>Studio</span>
    </button>
    <div className="topbar-divider"/>
    <div className="topbar-group history-controls">
      <button className="top-icon" title="Undo" aria-label="Undo" onClick={studio.undo} disabled={!studio.history.length}><Undo2 size={17}/></button>
      <button className="top-icon" title="Redo" aria-label="Redo" onClick={studio.redo} disabled={!studio.future.length}><Redo2 size={17}/></button>
      <button className="top-icon" title="History" aria-label="History" onClick={() => openModal('history')}><History size={17}/></button>
    </div>
    <div className="topbar-divider"/>
    <button className="topbar-action ui-button" onClick={() => openModal('import')}><Plus size={16}/> Import</button>
    <button className="export-button ui-button" onClick={() => openModal('export')}><Download size={16}/> Export</button>
  </header>;
}
