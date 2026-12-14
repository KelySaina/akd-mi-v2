import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Topbar } from '@/components/Topbar';
import {
    Building2, Layers, Palette, Bell, Shield, KeyRound, Plug, ArrowRight,
} from 'lucide-react';

type Card = {
    href: string;
    titleKey: string;
    descriptionKey: string;
    icon: React.ComponentType<{ className?: string }>;
    accent: string; // tailwind gradient classes
    disabled?: boolean;
};

const cards: Card[] = [
    {
        href: '/admin/institution',
        titleKey: 'institutionCard.title',
        descriptionKey: 'institutionCard.description',
        icon: Building2,
        accent: 'from-brand-500 to-cyan-500',
    },
    {
        href: '/admin/site',
        titleKey: 'siteBuilderCard.title',
        descriptionKey: 'siteBuilderCard.description',
        icon: Palette,
        accent: 'from-fuchsia-500 to-rose-500',
    },
    {
        href: '/admin/modules',
        titleKey: 'modulesCard.title',
        descriptionKey: 'modulesCard.description',
        icon: Layers,
        accent: 'from-amber-500 to-orange-600',
    },
    {
        href: '#',
        titleKey: 'securityCard.title',
        descriptionKey: 'securityCard.description',
        icon: Shield,
        accent: 'from-emerald-500 to-teal-600',
        disabled: true,
    },
    {
        href: '#',
        titleKey: 'apiKeysCard.title',
        descriptionKey: 'apiKeysCard.description',
        icon: KeyRound,
        accent: 'from-violet-500 to-indigo-600',
        disabled: true,
    },
    {
        href: '#',
        titleKey: 'notificationsCard.title',
        descriptionKey: 'notificationsCard.description',
        icon: Bell,
        accent: 'from-pink-500 to-rose-600',
        disabled: true,
    },
    {
        href: '#',
        titleKey: 'integrationsCard.title',
        descriptionKey: 'integrationsCard.description',
        icon: Plug,
        accent: 'from-sky-500 to-blue-600',
        disabled: true,
    },
];

export default async function SettingsHubPage() {
    const t = await getTranslations('admin');
    return (
        <>
            <Topbar title={t('settings.title')} />
            <main className="p-4 lg:p-6 max-w-6xl w-full mx-auto">
                <div className="mb-5">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{t('settings.heading')}</h1>
                    <p className="text-sm text-ink-500 dark:text-ink-400 mt-1">{t('settings.subheading')}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {cards.map((c) => {
                        const Icon = c.icon;
                        const title = t(`settings.${c.titleKey}`);
                        const description = t(`settings.${c.descriptionKey}`);
                        const Inner = (
                            <div className={`group relative h-full rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 p-5 transition ${c.disabled ? 'opacity-60' : 'hover:border-brand-400 dark:hover:border-brand-600 hover:shadow-lg hover:-translate-y-0.5'}`}>
                                <div className={`size-10 rounded-xl bg-gradient-to-br ${c.accent} grid place-items-center text-white shadow-md shadow-brand-500/20`}>
                                    <Icon className="size-5" />
                                </div>
                                <h3 className="mt-4 font-semibold flex items-center gap-2">
                                    {title}
                                    {c.disabled && (
                                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-ink-100 dark:bg-ink-800 text-ink-500">{t('settings.soon')}</span>
                                    )}
                                </h3>
                                <p className="mt-1 text-sm text-ink-500 dark:text-ink-400 leading-relaxed">{description}</p>
                                {!c.disabled && (
                                    <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
                                        {t('settings.open')} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                                    </div>
                                )}
                            </div>
                        );
                        if (c.disabled) {
                            return <div key={c.titleKey}>{Inner}</div>;
                        }
                        return (
                            <Link key={c.titleKey} href={c.href} className="block">
                                {Inner}
                            </Link>
                        );
                    })}
                </div>
            </main>
        </>
    );
}
