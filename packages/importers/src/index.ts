import { createSampleDocument, migrateDocument, parseDocument, SAMPLE_PORTRAIT_ID, type PortfolioDocument } from '@openfolio/schema';

function clearStarterPortrait(doc: PortfolioDocument): void { delete doc.assets[SAMPLE_PORTRAIT_ID]; doc.blocks[0].media = { ...doc.blocks[0].media, assetId: null, alt: '' }; }

export function importOpenFolioJson(source: string): PortfolioDocument { try { return migrateDocument(JSON.parse(source)); } catch (error) { throw new Error(error instanceof Error ? error.message : 'Invalid JSON document.'); } }
export function importResumeJson(source: string): PortfolioDocument {
  let data: Record<string, unknown>;
  try { data = JSON.parse(source) as Record<string, unknown>; } catch { throw new Error('Resume JSON is not valid JSON.'); }
  const basics = (data.basics ?? data) as Record<string, unknown>;
  const name = String(basics.name ?? 'Your Name');
  const doc = createSampleDocument();
  clearStarterPortrait(doc);
  doc.title = `${name} — Portfolio`;
  doc.description = String(basics.summary ?? 'Portfolio');
  doc.blocks[0].content = { ...doc.blocks[0].content, title: name, role: String(basics.label ?? 'Professional'), bio: String(basics.summary ?? ''), secondaryUrl: `mailto:${String(basics.email ?? '')}` };
  const work = Array.isArray(data.work) ? data.work as Record<string, unknown>[] : [];
  doc.blocks.find(b => b.type === 'timeline')!.content.items = work.map(w => ({ role: String(w.position ?? ''), organization: String(w.name ?? ''), period: [w.startDate, w.endDate || 'Present'].filter(Boolean).join(' — '), description: String(w.summary ?? '') }));
  const skills = Array.isArray(data.skills) ? data.skills as Record<string, unknown>[] : [];
  doc.blocks.find(b => b.type === 'skills')!.content.groups = skills.map(s => ({ name: String(s.name ?? 'Skills'), items: Array.isArray(s.keywords) ? s.keywords.map(String) : [] }));
  return parseDocument(doc);
}
export async function importGithub(username: string): Promise<{ document: PortfolioDocument; warning?: string }> {
  const user = username.trim().replace(/^@/, '');
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(user)) throw new Error('Enter a valid GitHub username.');
  try {
    const headers = { Accept: 'application/vnd.github+json' };
    const [profileResponse, reposResponse] = await Promise.all([fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, { headers }), fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=30`, { headers })]);
    if (!profileResponse.ok || !reposResponse.ok) throw new Error(profileResponse.status === 403 || reposResponse.status === 403 ? 'GitHub rate limit reached.' : 'GitHub profile could not be loaded.');
    const profile = await profileResponse.json() as Record<string, unknown>;
    const repos = await reposResponse.json() as Record<string, unknown>[];
    const doc = createSampleDocument();
    clearStarterPortrait(doc);
    const name = String(profile.name || profile.login || user);
    doc.title = `${name} — Portfolio`;
    doc.blocks[0].content = { ...doc.blocks[0].content, title: `Hi, I’m ${name}. I build for the web.`, role: String(profile.company || 'Developer & Maker'), bio: String(profile.bio || 'Explore selected work and open source projects.'), secondaryUrl: String(profile.html_url || `https://github.com/${user}`), secondaryLabel: 'GitHub profile' };
    doc.blocks.find(b => b.type === 'projects')!.content.items = repos.filter(r => !r.fork).sort((a, b) => Number(b.stargazers_count || 0) - Number(a.stargazers_count || 0)).slice(0, 6).map(r => ({ title: String(r.name || ''), category: String(r.language || 'Open Source'), description: String(r.description || 'Open source project'), tags: Array.isArray(r.topics) ? r.topics.map(String) : [], url: String(r.homepage || r.html_url || ''), repository: String(r.html_url || ''), problem: '', approach: '', tradeoffs: '', outcome: `${String(r.stargazers_count || 0)} stars` }));
    return { document: parseDocument(doc) };
  } catch (error) {
    if (error instanceof TypeError) return { document: createSampleDocument(), warning: 'Network unavailable. Loaded the sample portfolio.' };
    throw error;
  }
}
