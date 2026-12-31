import { useState } from 'react';
import { Play } from 'lucide-react';
import { exportSingleHtml } from '@openfolio/exporters';
import { useStudio } from './store';
import { readDocumentImages, blobToDataUrl } from './media';

export function Presentation() {
  const [blocked, setBlocked] = useState(false);

  async function openPreview() {
    // Open during the click so image processing doesn't lose user activation.
    const tab = window.open('about:blank', '_blank');
    setBlocked(!tab);
    if (!tab) return;
    tab.opener = null;
    const doc = useStudio.getState().document;
    const page = tab.document;
    page.title = doc.title + ' · Preview';
    page.body.style.cssText = 'background:#172820;color:#ebf6e7;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0';
    const status = page.createElement('p');
    status.setAttribute('role','status');
    status.textContent = 'Preparing your portfolio…';
    page.body.append(status);
    try {
      const images = await readDocumentImages(doc);
      const urls = Object.fromEntries(await Promise.all(Object.entries(images).map(
        async ([key,blob]) => [key,await blobToDataUrl(blob)]
      )));
      const html = exportSingleHtml(doc, id => urls[id]);
      if (tab.closed || tab.document !== page) return;
      // Keep the URL alive for refresh and anchor navigation in the preview tab.
      const url = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}));
      const cleanup = window.setInterval(() => {
        if (tab.closed) {
          URL.revokeObjectURL(url);
          window.clearInterval(cleanup);
        }
      }, 5000);
      tab.location.replace(url);
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : 'Preview unavailable. Check your images and try again.';
    }
  }

  return <>
    <button className="preview-trigger" aria-label="Preview in new tab" title="Preview in new tab" onClick={openPreview}><Play size={14}/><span>Preview ↗</span></button>
    {blocked && <button role="alert" onClick={()=>setBlocked(false)}>Allow pop-ups to preview · Dismiss</button>}
  </>;
}
