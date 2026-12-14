'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Languages } from 'lucide-react';
import { localeCookieName, locales } from '@/i18n/config';

/** Small FR/EN switcher. Sets the locale cookie and refreshes the current
 * route so server components re-render with the new language. */
export function LocaleSwitcher({ className = '' }: { className?: string }) {
    const locale = useLocale();
    const router = useRouter();
    const t = useTranslations('common.localeSwitcher');
    const [isPending, startTransition] = useTransition();

    function setLocale(next: string) {
        if (next === locale) return;
        document.cookie = `${localeCookieName}=${next}; path=/; max-age=31536000; samesite=lax`;
        startTransition(() => router.refresh());
    }

    return (
        <label className={`inline-flex items-center gap-1.5 text-sm ${className}`}>
            <Languages className="size-4 text-ink-400" aria-hidden="true" />
            <span className="sr-only">{t('label')}</span>
            <select
                value={locale}
                disabled={isPending}
                onChange={(e) => setLocale(e.target.value)}
                className="bg-transparent outline-none cursor-pointer disabled:opacity-60"
                aria-label={t('label')}
            >
                {locales.map((l) => (
                    <option key={l} value={l}>
                        {t(l)}
                    </option>
                ))}
            </select>
        </label>
    );
}
