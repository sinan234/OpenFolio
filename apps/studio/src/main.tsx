import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './Home';
import './showcase.css';

const loadStudio = () => import('./App');
const Studio = React.lazy(loadStudio);
const Showcase = React.lazy(() => import('./Showcase'));

function StudioLoader() {
  return <main className="studio-loading" role="status" aria-live="polite" aria-label="Opening OpenFolio Studio">
    <div className="studio-loading-grid" aria-hidden="true"/>
    <div className="studio-loading-content">
      <div className="studio-loading-symbol" aria-hidden="true"><span>✳</span></div>
      <span className="studio-loading-kicker">OPENFOLIO / STUDIO</span>
      <h1>Making room for<br/><em>your ideas.</em></h1>
      <p>Opening your creative workspace</p>
      <div className="studio-loading-track" aria-hidden="true"><span/></div>
    </div>
  </main>;
}

function Router() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => { document.documentElement.dataset.route = path.startsWith('/studio') ? 'studio' : path.startsWith('/showcase') ? 'showcase' : 'home'; }, [path]);
  useEffect(() => {
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[data-app-route]');
      if (!link || link.origin !== window.location.origin || link.target || link.hasAttribute('download')) return;
      event.preventDefault();
      if (link.pathname === window.location.pathname) return;
      window.history.pushState(null, '', link.pathname);
      setPath(link.pathname);
      window.scrollTo(0, 0);
    };
    const back = () => setPath(window.location.pathname);
    const prefetch = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('a[data-app-route][href="/studio"]')) void loadStudio();
    };
    document.addEventListener('click', navigate);
    document.addEventListener('pointerover', prefetch);
    document.addEventListener('focusin', prefetch);
    window.addEventListener('popstate', back);
    return () => { document.removeEventListener('click', navigate); document.removeEventListener('pointerover', prefetch); document.removeEventListener('focusin', prefetch); window.removeEventListener('popstate', back); };
  }, []);
  return path.startsWith('/studio') ? <React.Suspense fallback={<StudioLoader/>}><Studio/></React.Suspense> : path.startsWith('/showcase') ? <React.Suspense fallback={<main className="showcase-fallback" role="status">Preparing the example portfolio…</main>}><Showcase/></React.Suspense> : <Home/>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><Router/></React.StrictMode>);
