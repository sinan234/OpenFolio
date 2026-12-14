import { migrateDocument, SAMPLE_PORTRAIT_ID, type PortfolioDocument } from '@openfolio/schema';

type Asset = PortfolioDocument['assets'][string];
const DATABASE = 'openfolio-media';
const STORE = 'images';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Image storage is unavailable.'));
  });
}

async function transaction<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore, resolve: (value: T) => void, reject: (reason: unknown) => void) => void): Promise<T> {
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    let value: T;
    tx.oncomplete = () => { db.close(); resolve(value); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error('Image storage failed.')); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error('Image storage was interrupted.')); };
    operation(tx.objectStore(STORE), result => { value = result; }, reject);
  });
}

export async function putImage(id: string, blob: Blob): Promise<void> { await transaction<void>('readwrite', (store, resolve) => { store.put(blob, id); resolve(); }); }
export async function getImage(id: string): Promise<Blob | undefined> {
  let saved: Blob | undefined;
  try { saved = await transaction<Blob | undefined>('readonly', (store, resolve) => { const request = store.get(id); request.onsuccess = () => resolve(request.result as Blob | undefined); }); }
  catch (error) { if (id !== SAMPLE_PORTRAIT_ID) throw error; }
  if (saved || id !== SAMPLE_PORTRAIT_ID) return saved;
  const response = await fetch('/sample-portrait.png');
  return response.ok ? response.blob() : undefined;
}

function detectedMime(bytes: Uint8Array): Asset['mime'] | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'GIF8') return 'image/gif';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  if (String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp' && String.fromCharCode(...bytes.slice(8, 12)).startsWith('avi')) return 'image/avif';
  return null;
}

export async function saveUploadedImage(file: File): Promise<Asset> {
  if (!file.size || file.size > 12 * 1024 * 1024) throw new Error('Choose an image smaller than 12 MB.');
  const mime = detectedMime(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!mime || (file.type && file.type !== mime)) throw new Error('Choose a valid JPG, PNG, WebP, AVIF, or GIF image.');
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error('This image could not be decoded.'); }
  let { width, height } = bitmap;
  if (width > 12000 || height > 12000 || width * height > 60_000_000) { bitmap.close(); throw new Error('Image dimensions are too large.'); }
  let stored: Blob = file;
  let storedMime: Asset['mime'] = mime;
  if (mime !== 'image/gif' && (file.size > 2_000_000 || Math.max(width, height) > 2200)) {
    const scale = Math.min(1, 2200 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) { bitmap.close(); throw new Error('Image processing is unavailable.'); }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const optimized = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', .86));
    if (optimized && (optimized.size < file.size || scale < 1)) { stored = optimized; storedMime = 'image/webp'; width = canvas.width; height = canvas.height; }
  }
  bitmap.close();
  const asset: Asset = { id: crypto.randomUUID(), name: file.name.slice(0, 240) || 'Image', mime: storedMime, width, height, size: stored.size };
  await putImage(asset.id, stored);
  return asset;
}

export function assetExtension(mime: Asset['mime']): string { return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' })[mime]; }
export function assetPath(asset: Asset): string { return `assets/${asset.id}.${assetExtension(asset.mime)}`; }
export async function readDocumentImages(doc: PortfolioDocument): Promise<Record<string, Blob>> {
  const entries = await Promise.all(Object.values(doc.assets).map(async asset => {
    const blob = await getImage(asset.id);
    if (!blob) throw new Error(`Image “${asset.name}” is missing from this browser. Restore a complete backup or replace it.`);
    return [asset.id, blob] as const;
  }));
  return Object.fromEntries(entries);
}
export function blobToDataUrl(blob: Blob): Promise<string> { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsDataURL(blob); }); }
export async function exportDocumentBackup(doc: PortfolioDocument): Promise<string> { const blobs = await readDocumentImages(doc); const images = Object.fromEntries(await Promise.all(Object.entries(blobs).map(async ([id, blob]) => [id, await blobToDataUrl(blob)]))); return JSON.stringify({ format: 'openfolio-backup', document: doc, images }, null, 2); }
export async function restoreDocumentBackup(source: string): Promise<PortfolioDocument> {
  const parsed = JSON.parse(source) as unknown;
  if (typeof parsed !== 'object' || !parsed || !('format' in parsed)) return migrateDocument(parsed);
  const backup = parsed as { format?: string; document?: unknown; images?: Record<string, string> };
  if (backup.format !== 'openfolio-backup') throw new Error('Unsupported backup format.');
  const doc = migrateDocument(backup.document);
  for (const asset of Object.values(doc.assets)) {
    const data = backup.images?.[asset.id];
    if (!data?.startsWith(`data:${asset.mime};base64,`)) throw new Error(`Image “${asset.name}” is missing from the backup.`);
    const blob = await (await fetch(data)).blob();
    if (blob.size !== asset.size) throw new Error(`Image “${asset.name}” failed backup validation.`);
    await putImage(asset.id, blob);
  }
  return doc;
}
