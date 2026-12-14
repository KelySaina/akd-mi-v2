'use client';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { Topbar, PrimaryButton } from '@/components/Topbar';
import { DataTable, Avatar, Badge } from '@/components/DataTable';
import { Modal, TextInput, Button, FormSection, FormGrid, FormFull } from '@/components/ui';
import { PasswordReveal } from '@/components/PasswordReveal';
import { useDialog } from '@/components/DialogProvider';
import { api } from '@/lib/api';

type Role = 'INSTANCE_ADMIN' | 'MANAGER' | 'TEACHER' | 'STUDENT';

type User = {
  id: string; email: string; name: string; role: Role;
  extraRoles?: Role[]; roles?: Role[];
  avatarUrl?: string | null; isActive: boolean; createdAt: string;
};

const ROLES: Role[] = ['INSTANCE_ADMIN', 'MANAGER', 'TEACHER', 'STUDENT'];

const ROLE_KEY: Record<Role, string> = {
  INSTANCE_ADMIN: 'admin',
  MANAGER: 'manager',
  TEACHER: 'teacher',
  STUDENT: 'student',
};

function ToneForRole(r: Role): 'brand' | 'success' | 'warn' | 'default' {
  if (r === 'INSTANCE_ADMIN') return 'brand';
  if (r === 'MANAGER') return 'warn';
  if (r === 'TEACHER') return 'success';
  return 'default';
}

export default function UsersPage() {
  const t = useTranslations('admin');
  const dialog = useDialog();
  const [rows, setRows] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);
  const [form, setForm] = useState({ email: '', name: '', password: '', role: 'MANAGER' as Role });
  const [error, setError] = useState<string | null>(null);
  const [regenResult, setRegenResult] = useState<{ user: string; password: string } | null>(null);
  const [rolesEdit, setRolesEdit] = useState<{ user: User; primary: Role; extras: Set<Role> } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get('/users?limit=50');
      setRows(res.items ?? []);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/users', form);
      setOpenCreate(false);
      setForm({ email: '', name: '', password: '', role: 'MANAGER' });
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function regenerate(u: User) {
    const ok = await dialog.confirm({
      title: t('users.regenerateConfirm.title'),
      message: t('users.regenerateConfirm.message', { name: u.name, email: u.email }),
      confirmLabel: t('users.regenerateConfirm.confirmLabel'),
    });
    if (!ok) return;
    try {
      const res = await api.post<{ generatedPassword: string }>(`/password-resets/admin-regenerate/${u.id}`);
      setRegenResult({ user: u.name, password: res.generatedPassword });
    } catch (e: any) {
      dialog.alert({ title: t('users.failed'), message: e.message, tone: 'danger' });
    }
  }

  function openRolesEditor(u: User) {
    const extras = new Set<Role>((u.extraRoles ?? []).filter((r) => r !== u.role));
    setRolesEdit({ user: u, primary: u.role, extras });
  }

  async function saveRoles() {
    if (!rolesEdit) return;
    try {
      const extras = Array.from(rolesEdit.extras).filter((r) => r !== rolesEdit.primary);
      await api.patch(`/users/${rolesEdit.user.id}/roles`, {
        role: rolesEdit.primary,
        extraRoles: extras,
      });
      setRolesEdit(null);
      await load();
    } catch (e: any) {
      dialog.alert({ title: t('users.rolesUpdateFailed'), message: e.message, tone: 'danger' });
    }
  }

  function toggleExtra(r: Role) {
    if (!rolesEdit) return;
    if (r === rolesEdit.primary) return;
    const next = new Set(rolesEdit.extras);
    if (next.has(r)) next.delete(r); else next.add(r);
    setRolesEdit({ ...rolesEdit, extras: next });
  }

  return (
    <>
      <Topbar title={t('users.title')} action={<PrimaryButton onClick={() => setOpenCreate(true)}>{t('users.newUser')}</PrimaryButton>} />
      <main className="p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {error && <div className="mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{error}</div>}

        {loading ? (
          <div className="rounded-2xl bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-800 p-8 space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-10 rounded shimmer" />)}
          </div>
        ) : (
          <DataTable
            rows={rows}
            empty={t('users.empty')}
            columns={[
              { key: 'user', header: t('users.columns.user'), render: (r) => (
                <div className="flex items-center gap-3">
                  <Avatar name={r.name} src={r.avatarUrl} />
                  <div>
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-ink-500">{r.email}</div>
                  </div>
                </div>
              ) },
              { key: 'role', header: t('users.columns.roles'), render: (r) => {
                const effective: Role[] = r.roles ?? [r.role, ...(r.extraRoles ?? [])];
                const set = Array.from(new Set(effective));
                return (
                  <div className="flex flex-wrap gap-1.5 items-center">
                    {set.map((role) => (
                      <Badge key={role} tone={ToneForRole(role)}>
                        {role === r.role ? '★ ' : ''}{t(`users.roles.${ROLE_KEY[role]}.label`)}
                      </Badge>
                    ))}
                  </div>
                );
              } },
              { key: 'status', header: t('users.columns.status'), render: (r) => (
                <Badge tone={r.isActive ? 'success' : 'danger'}>{r.isActive ? t('users.status.active') : t('users.status.disabled')}</Badge>
              ) },
              { key: 'created', header: t('users.columns.created'), render: (r) =>
                <span className="text-ink-500">{new Date(r.createdAt).toLocaleDateString()}</span> },
              { key: 'actions', header: '', render: (r) => (
                <div className="flex items-center gap-1.5 justify-end">
                  <button
                    onClick={() => openRolesEditor(r)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition"
                    title={t('users.editRolesTitle')}
                  >
                    <ShieldCheck className="size-3.5" /> {t('users.rolesButton')}
                  </button>
                  <button
                    onClick={() => regenerate(r)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800 transition"
                    title={t('users.regeneratePasswordTitle')}
                  >
                    <KeyRound className="size-3.5" /> {t('users.resetButton')}
                  </button>
                </div>
              ) },
            ]}
          />
        )}
      </main>

      {/* Create user */}
      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title={t('users.createModal.title')}
        description={t('users.createModal.description')}
        icon={<UserPlus className="size-5" />}
        intent="primary"
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpenCreate(false)}>{t('users.cancel')}</Button>
            <Button type="submit" onClick={() => (document.getElementById('user-form') as HTMLFormElement)?.requestSubmit()}>
              <UserPlus className="size-4" /> {t('users.createModal.submit')}
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={create} className="space-y-6">
          <FormSection
            title={t('users.createModal.identitySection.title')}
            description={t('users.createModal.identitySection.description')}
            required
          >
            <FormGrid cols={2}>
              <TextInput
                label={t('users.createModal.fullName')}
                value={form.name}
                onChange={(v) => setForm({ ...form, name: v })}
                required
                placeholder={t('users.createModal.fullNamePlaceholder')}
                hint={t('users.createModal.fullNameHint')}
                maxLength={120}
              />
              <TextInput
                label={t('users.createModal.email')}
                type="email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
                required
                placeholder={t('users.createModal.emailPlaceholder')}
                hint={t('users.createModal.emailHint')}
              />
            </FormGrid>
          </FormSection>

          <FormSection
            title={t('users.createModal.passwordSection.title')}
            description={t('users.createModal.passwordSection.description')}
            required
          >
            <TextInput
              label={t('users.createModal.password')}
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
              required
              placeholder={t('users.createModal.passwordPlaceholder')}
              hint={t('users.createModal.passwordHint')}
            />
          </FormSection>

          <FormSection
            title={t('users.createModal.roleSection.title')}
            description={t('users.createModal.roleSection.description')}
            required
          >
            <label className="block">
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 text-ink-900 dark:text-ink-100 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/30"
              >
                {ROLES.map((r) => <option key={r} value={r}>{t(`users.roles.${ROLE_KEY[r]}.label`)}</option>)}
              </select>
              <span className="block text-xs text-ink-500 dark:text-ink-400 mt-1.5">{t(`users.roles.${ROLE_KEY[form.role]}.hint`)}</span>
            </label>
            <FormFull>
              <div className="text-xs text-ink-500 dark:text-ink-400 bg-ink-50 dark:bg-ink-800/60 rounded-lg px-3 py-2 border border-ink-200 dark:border-ink-700">
                {t('users.createModal.roleTip')}
              </div>
            </FormFull>
          </FormSection>
        </form>
      </Modal>

      {/* Edit roles */}
      <Modal
        open={!!rolesEdit}
        onClose={() => setRolesEdit(null)}
        title={rolesEdit ? t('users.rolesModal.titleWithName', { name: rolesEdit.user.name }) : t('users.rolesModal.title')}
        description={t('users.rolesModal.description')}
        icon={<ShieldCheck className="size-5" />}
        intent="primary"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRolesEdit(null)}>{t('users.cancel')}</Button>
            <Button onClick={saveRoles}><ShieldCheck className="size-4" /> {t('users.rolesModal.save')}</Button>
          </>
        }
      >
        {rolesEdit && (
          <div className="space-y-6">
            <FormSection
              title={t('users.rolesModal.primaryRole.title')}
              description={t('users.rolesModal.primaryRole.description')}
              required
            >
              <select
                value={rolesEdit.primary}
                onChange={(e) => {
                  const primary = e.target.value as Role;
                  const extras = new Set(rolesEdit.extras);
                  extras.delete(primary);
                  setRolesEdit({ ...rolesEdit, primary, extras });
                }}
                className="w-full px-3 py-2 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-800 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:focus:ring-brand-500/30"
              >
                {ROLES.map((r) => <option key={r} value={r}>{t(`users.roles.${ROLE_KEY[r]}.label`)}</option>)}
              </select>
              <span className="block text-xs text-ink-500 dark:text-ink-400 mt-1.5">{t(`users.roles.${ROLE_KEY[rolesEdit.primary]}.hint`)}</span>
            </FormSection>

            <FormSection
              title={t('users.rolesModal.additionalRoles.title')}
              description={t('users.rolesModal.additionalRoles.description')}
            >
              <div className="space-y-2">
                {ROLES.filter((r) => r !== rolesEdit.primary).map((r) => {
                  const checked = rolesEdit.extras.has(r);
                  return (
                    <label
                      key={r}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                        checked
                          ? 'border-brand-400 bg-brand-50 dark:bg-brand-500/10'
                          : 'border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 accent-brand-500"
                        checked={checked}
                        onChange={() => toggleExtra(r)}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{t(`users.roles.${ROLE_KEY[r]}.label`)}</div>
                        <div className="text-xs text-ink-500 dark:text-ink-400">{t(`users.roles.${ROLE_KEY[r]}.hint`)}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </FormSection>
          </div>
        )}
      </Modal>

      {/* Regenerated password reveal */}
      <Modal
        open={!!regenResult}
        onClose={() => setRegenResult(null)}
        title={t('users.regenModal.title')}
        footer={<Button onClick={() => setRegenResult(null)}>{t('users.done')}</Button>}
      >
        {regenResult && (
          <div className="space-y-3">
            <p className="text-sm text-ink-600 dark:text-ink-300">
              {t.rich('users.regenModal.message', { name: regenResult.user, strong: (chunks) => <strong>{chunks}</strong> })}
            </p>
            <PasswordReveal password={regenResult.password} />
          </div>
        )}
      </Modal>
    </>
  );
}
