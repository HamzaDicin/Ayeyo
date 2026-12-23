import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { BrowserFiles, FullError, type Files } from './save/files';

/** What the Android part offers. See FamilyPlugin.java. */
interface FamilyPlugin {
  read(o: { path: string }): Promise<{ data?: string }>;
  write(o: { path: string; data: string }): Promise<void>;
  remove(o: { path: string }): Promise<void>;
  list(o: { prefix: string }): Promise<{ paths: string[] }>;
  shareText(o: { text: string; title: string }): Promise<void>;
  shareFile(o: { path: string; title: string; type: string }): Promise<void>;
  leave(): Promise<void>;
  addListener(name: 'shared', f: (e: { error?: 'full' | 'long' | 'damaged' }) => void): Promise<PluginListenerHandle>;
}
const plugin = registerPlugin<FamilyPlugin>('Family');
export const onPhone = Capacitor.getPlatform() === 'android';

const toText = (d: Uint8Array): string => { let s = ''; for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode(...d.subarray(i, i + 0x8000)); return btoa(s); };
const toBytes = (s: string): Uint8Array => { const b = atob(s); const d = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) d[i] = b.charCodeAt(i); return d; };

class PhoneFiles implements Files {
  async read(path: string) { const { data } = await plugin.read({ path }); return data === undefined ? undefined : toBytes(data); }
  async write(path: string, d: Uint8Array) { try { await plugin.write({ path, data: toText(d) }); } catch (e) { throw (e as { code?: string }).code === 'FULL' ? new FullError() : e; } }
  async remove(path: string) { await plugin.remove({ path }); }
  async list(prefix: string) { return (await plugin.list({ prefix })).paths; }
}
export const openFiles = (): Promise<Files> => (onPhone ? Promise.resolve(new PhoneFiles()) : BrowserFiles.open());

/** Voice notes that another app shared wait here until the parent has decided. They survive the app being closed. */
export const INBOX = 'inbox/';
export const onShared = (f: (error?: 'full' | 'long' | 'damaged') => void): void => { if (onPhone) void plugin.addListener('shared', (e) => f(e.error)); };

export async function shareText(text: string, title: string): Promise<void> {
  if (onPhone) return plugin.shareText({ text, title });
  if (navigator.share) await navigator.share({ text, title }).catch(() => undefined); else await navigator.clipboard?.writeText(text).catch(() => undefined);
}
export async function shareFile(files: Files, name: string, data: Uint8Array, title: string): Promise<void> {
  if (onPhone) { await files.write(`share/${name}`, data); return plugin.shareFile({ path: `share/${name}`, title, type: 'application/zip' }); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: 'application/zip' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const leaveApp = (): void => { if (onPhone) void plugin.leave(); };
