'use client';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Loader2, Trash2, Copy, Search, ImagePlus, Image as ImageIcon, Sparkles, Layout, FileText, Film, Wand2, Box, ArrowRight } from 'lucide-react';
import { Topbar, PrimaryButton } from '@/components/Topbar';
import { Button, Modal, TextInput } from '@/components/ui';
import { api, uploadFile } from '@/lib/api';
import { MEDIA_KINDS, type MediaItem } from '@/components/MediaPicker';
import { useDialog } from '@/components/DialogProvider';

type KindOption = {
  value: string;
  key: string;
  icon: typeof ImageIcon;
};

const KIND_OPTIONS: KindOption[] = [
  { value: 'auto',     key: 'auto',     icon: Wand2 },
  { value: 'logo',     key: 'logo',     icon: Sparkles },
  { value: 'cover',    key: 'cover',    icon: Layout },
  { value: 'gallery',  key: 'gallery',  icon: ImageIcon },
  { value: 'document', key: 'document', icon: FileText },
  { value: 'video',    key: 'video',    icon: Film },
  { value: 'other',    key: 'other',    icon: Box },
];

export default function MediaLibraryPage() {
  const t = useTranslations('admin');
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [editItem, setEditItem] = useState<MediaItem | null>(null);
  const [pendingFiles, setPendingFiles] = useState<File[] | null>(null);
  const [chosenKind, setChosenKind] = useState<string>('auto');
  const fileInput = useRef<HTMLInputElement>(null);
  const dialog = useDialog();

  async function reload() {
    setError(null);
    try { setItems(await api.get<MediaItem[]>('/institution/media')); }
    catch (e: any) { setError(e.message); }
  }

  useEffect(() => { (async () => { setLoading(true); await reload(); setLoading(false); })(); }, []);

  function promptKind(files: File[]) {
    if (!files.length) return;
    setPendingFiles(files);
    setChosenKind('auto');
  }

  function kindFromMime(mime: string): string {
    if (mime.startsWith('image/')) return 'gallery';
    if (mime.startsWith('video/')) return 'video';
    return 'document';
  }

  async function ingest(files: File[], kindHint: string) {
    setUploading(true); setError(null);
    try {
      for (const f of files) {
        const up = await uploadFile(f);
        const kind = kindHint === 'auto' ? kindFromMime(f.type || '') : kindHint;
        await api.post('/institution/media', {
          kind,
          url: up.url,
          title: f.name,
          filename: f.name,
          mimeType: up.mimeType ?? f.type ?? null,
          size: up.size ?? f.size ?? null,
        });
      }
      await reload();
    } catch (e: any) { setError(e.message); }
    finally { setUploading(false); }
  }

  async function remove(id: string) {
    const ok = await dialog.confirm({
      title: t('media.deleteConfirm.title'),
      message: t('media.deleteConfirm.message'),
      tone: 'danger',
      confirmLabel: t('media.deleteConfirm.confirmLabel'),
    });
    if (!ok) return;
    try { await api.delete(`/institution/media/${id}`); await reload(); }
    catch (e: any) { setError(e.message); }
  }

  const filtered = items.filter((m) => {
    if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
    if (q && !(m.url + ' ' + (m.caption ?? '')).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <Topbar
        title={t('media.title')}
        action={
          <PrimaryButton onClick={() => fileInput.current?.click()}>
            {uploading ? t('media.uploading') : t('media.upload')}
          </PrimaryButton>
        }
      />
      <main className="p-4 lg:p-6 max-w-7xl w-full mx-auto space-y-4">
        <input
          ref={fileInput}
          type="file"
          accept="image/*,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files) promptKind(Array.from(e.target.files)); if (fileInput.current) fileInput.current.value = ''; }}
        />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 flex-1 min-w-[14rem]">
            <Search className="size-4 text-ink-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('media.searchPlaceholder')}
              className="bg-transparent outline-none text-sm flex-1 placeholder:text-ink-400"
            />
          </div>
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-sm capitalize"
          >
            <option value="all">{t('media.allKinds')}</option>
            {MEDIA_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <div className="text-sm text-ink-500 dark:text-ink-400 ml-auto">
            {t('media.itemCount', { n: filtered.length })}
          </div>
        </div>

        {error && (
          <div className="text-sm text-rose-700 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg px-3 py-2">{error}</div>
        )}

        {/* Dropzone + grid */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragOver(false);
            if (e.dataTransfer.files?.length) promptKind(Array.from(e.dataTransfer.files));
          }}
          className={[
            'rounded-2xl border-2 border-dashed transition',
            dragOver ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-500/5' : 'border-ink-200 dark:border-ink-800',
            'bg-white dark:bg-ink-900 p-4 min-h-[20rem]',
          ].join(' ')}
        >
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {Array.from({ length: 10 }).map((_, i) => <div key={i} className="aspect-square rounded-xl shimmer" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="h-72 grid place-items-center text-center text-ink-500 dark:text-ink-400">
              <div>
                <ImagePlus className="size-10 mx-auto opacity-50" />
                <div className="mt-3 text-sm">{t.rich('media.dropHint', { upload: (chunks) => <button onClick={() => fileInput.current?.click()} className="text-brand-700 dark:text-brand-300 hover:underline">{chunks}</button> })}</div>
                <div className="text-xs mt-1">{t('media.dropSubHint')}</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filtered.map((m) => (
                <MediaCard key={m.id} item={m} onDelete={() => remove(m.id)} onEdit={() => setEditItem(m)} />
              ))}
            </div>
          )}
        </div>
      </main>

      <EditMediaModal
        item={editItem}
        onClose={() => setEditItem(null)}
        onSaved={async () => { setEditItem(null); await reload(); }}
        onError={setError}
      />

      <Modal
        open={!!pendingFiles}
        onClose={() => !uploading && setPendingFiles(null)}
        title={t('media.kindModal.title')}
        description={pendingFiles && pendingFiles.length === 1
          ? t('media.kindModal.descriptionSingle', { name: pendingFiles[0].name })
          : t('media.kindModal.descriptionMultiple', { n: pendingFiles?.length ?? 0 })}
        size="xl"
        dismissOnBackdrop={!uploading}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingFiles(null)} disabled={uploading}>{t('media.cancel')}</Button>
            <Button
              onClick={async () => {
                const files = pendingFiles;
                if (!files) return;
                setPendingFiles(null);
                await ingest(files, chosenKind);
              }}
              disabled={uploading}
            >
              {uploading ? <><Loader2 className="size-4 animate-spin" /> {t('media.uploading')}</> : <>{t('media.uploadCount', { n: pendingFiles?.length ?? 0 })} <ArrowRight className="size-4" /></>}
            </Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          {KIND_OPTIONS.map((k) => {
            const Icon = k.icon;
            const active = chosenKind === k.value;
            return (
              <button
                key={k.value}
                type="button"
                onClick={() => setChosenKind(k.value)}
                className={[
                  'text-left rounded-xl border p-3 transition flex gap-3',
                  active
                    ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10 ring-2 ring-brand-500/30'
                    : 'border-ink-200 dark:border-ink-700 hover:border-brand-400 hover:bg-ink-50 dark:hover:bg-ink-800/60',
                ].join(' ')}
              >
                <div className={[
                  'size-9 rounded-lg grid place-items-center shrink-0',
                  active ? 'bg-brand-500 text-white' : 'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-300',
                ].join(' ')}>
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t(`media.kinds.${k.key}.label`)}</div>
                  <div className="text-xs text-ink-600 dark:text-ink-300 mt-0.5 leading-snug">{t(`media.kinds.${k.key}.blurb`)}</div>
                  <div className="text-[11px] text-ink-500 dark:text-ink-400 mt-1 italic">{t('media.exampleLabel')} {t(`media.kinds.${k.key}.example`)}</div>
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </>
  );
}

function MediaCard({ item, onDelete, onEdit }: { item: MediaItem; onDelete: () => void; onEdit: () => void }) {
  const t = useTranslations('admin');
  const [copied, setCopied] = useState(false);
  const isImage = /\.(png|jpe?g|gif|webp|svg)$/i.test(item.url) || item.kind !== 'document';
  return (
    <div className="group relative rounded-xl overflow-hidden border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-800">
      <button onClick={onEdit} className="block aspect-square w-full">
        {isImage
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={item.url} alt={item.caption ?? ''} className="size-full object-cover" />
          : <div className="size-full grid place-items-center text-ink-500 text-xs uppercase">{item.kind}</div>}
      </button>
      <div className="absolute inset-x-0 bottom-0 px-2 py-1.5 bg-gradient-to-t from-black/70 to-transparent text-white text-[11px] flex items-center justify-between gap-1">
        <span className="capitalize truncate">{item.kind}</span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={async () => {
              try { await navigator.clipboard.writeText(item.url); setCopied(true); setTimeout(() => setCopied(false), 1500); }
              catch { /* ignore */ }
            }}
            className="size-6 grid place-items-center rounded bg-white/15 hover:bg-white/25"
            title={t('media.copyUrl')}
          >
            <Copy className="size-3" />
          </button>
          <button
            onClick={onDelete}
            className="size-6 grid place-items-center rounded bg-rose-500/80 hover:bg-rose-500"
            title={t('media.delete')}
          >
            <Trash2 className="size-3" />
          </button>
        </div>
      </div>
      {copied && (
        <div className="absolute top-1 right-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500 text-white">{t('media.copied')}</div>
      )}
    </div>
  );
}

function EditMediaModal({
  item, onClose, onSaved, onError,
}: { item: MediaItem | null; onClose: () => void; onSaved: () => void; onError: (m: string | null) => void }) {
  const t = useTranslations('admin');
  const [form, setForm] = useState({ kind: '', caption: '', sortOrder: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (item) setForm({ kind: item.kind, caption: item.caption ?? '', sortOrder: item.sortOrder ?? 0 });
  }, [item]);

  async function save() {
    if (!item) return;
    setBusy(true); onError(null);
    try {
      await api.patch(`/institution/media/${item.id}`, {
        kind: form.kind,
        caption: form.caption || null,
        sortOrder: Number(form.sortOrder) || 0,
      });
      onSaved();
    } catch (e: any) { onError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <Modal
      open={!!item}
      onClose={onClose}
      title={t('media.editModal.title')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t('media.cancel')}</Button>
          <Button onClick={save} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : t('media.save')}</Button>
        </>
      }
    >
      {item && (
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden border border-ink-200 dark:border-ink-800 bg-ink-50 dark:bg-ink-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt="" className="w-full max-h-64 object-contain bg-checker" />
          </div>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={item.url}
              className="flex-1 px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-xs text-ink-600 dark:text-ink-300"
            />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(item.url)}
              className="px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 text-sm hover:bg-ink-100 dark:hover:bg-ink-800"
            >
              <Copy className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium text-ink-700 dark:text-ink-200">{t('media.editModal.kind')}</span>
              <select
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-ink-900 dark:text-ink-100 text-sm capitalize"
              >
                {MEDIA_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <TextInput
              label={t('media.editModal.sortOrder')} type="number"
              value={String(form.sortOrder)}
              onChange={(v) => setForm({ ...form, sortOrder: Number(v) || 0 })}
            />
          </div>
          <TextInput label={t('media.editModal.caption')} value={form.caption} onChange={(v) => setForm({ ...form, caption: v })} />
        </div>
      )}
    </Modal>
  );
}
