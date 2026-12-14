import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { createShowcaseDocument, SAMPLE_PORTRAIT_ID } from '@openfolio/schema';
import { exportStaticFiles } from '@openfolio/exporters';
import { blobToDataUrl } from './media';
import { useStudio } from './store';
import './showcase.css';

export default function Showcase() {
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    fetch('/sample-portrait.png').then(response => {
      if (!response.ok) throw new Error('The sample portrait could not be loaded.');
      return response.blob();
    }).then(blobToDataUrl).then(url => {
      if (active) {
        const files = exportStaticFiles(createShowcaseDocument(), id => id === SAMPLE_PORTRAIT_ID ? url : undefined);
        const page = new DOMParser().parseFromString(files['index.html'], 'text/html');
        const site = page.querySelector('.pf-site');
        if (!site) throw new Error('The sample portfolio could not be rendered.');
        site.querySelectorAll('.pf-motion').forEach(section => section.classList.add('pf-visible'));
        setCss(files['styles.css']);
        setHtml(site.outerHTML);
      }
    }).catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'The showcase could not be loaded.'); });
    return () => { active = false; };
  }, []);
  const edit = () => useStudio.getState().replaceDocument(createShowcaseDocument());
  return <div className="showcase-shell">
    <header className="showcase-header"><a data-app-route href="/" className="showcase-back"><ArrowLeft size={16}/> OpenFolio</a><div><strong>Example portfolio</strong><span>Built entirely in OpenFolio</span></div><a data-app-route href="/studio" onClick={edit} className="showcase-edit">Edit this example <ArrowRight size={16}/></a></header>
    {error ? <div className="showcase-error" role="alert">{error}</div> : html ? <div className="showcase-preview" aria-label="Alex Morgan sample portfolio"><style>{css}</style><div dangerouslySetInnerHTML={{ __html: html }}/></div> : <div className="showcase-loading" role="status"><ExternalLink size={22}/>Preparing the sample portfolio…</div>}
  </div>;
}
