import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import { listActiveCategories } from '@/lib/categories';
import { DirectoryClient, type PublicInstance, type CategoryItem } from '@/components/DirectoryClient';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import {
    Rocket, ShieldCheck, Layers, Cloud, BarChart3, Users, Workflow,
    Mail, ArrowRight, Check, Server,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PublicDirectory() {
    const t = await getTranslations('portal.publicDirectory');
    const [instances, categories] = await Promise.all([
        prisma.instance.findMany({
            where: { isPublished: true, status: { in: ['RUNNING'] } },
            orderBy: { name: 'asc' },
            take: 200,
            select: {
                id: true, slug: true, name: true, category: true,
                description: true, city: true, country: true,
                logoUrl: true, publicUrl: true,
            },
        }).catch(() => [] as PublicInstance[]),
        listActiveCategories().catch(() => [] as CategoryItem[]),
    ]);

    return (
        <div className="min-h-screen">
            {/* ── Public top bar ───────────────────────────────────────── */}
            <header className="border-b border-[var(--border)] bg-[var(--panel)]/70 backdrop-blur sticky top-0 z-20">
                <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
                    <Link href="/" className="inline-flex items-center gap-2 font-semibold">
                        <span className="size-7 rounded-lg gradient-brand grid place-items-center text-white text-xs font-bold">AK</span>
                        AKD-MI
                    </Link>
                    <nav className="flex items-center gap-1 text-sm">
                        <a href="#directory" className="hidden sm:inline-flex items-center h-9 px-3 rounded-lg muted hover:text-[var(--ink)]">{t('nav.search')}</a>
                        <a href="#features" className="hidden sm:inline-flex items-center h-9 px-3 rounded-lg muted hover:text-[var(--ink)]">{t('nav.platform')}</a>
                        <a href="#how" className="hidden sm:inline-flex items-center h-9 px-3 rounded-lg muted hover:text-[var(--ink)]">{t('nav.howItWorks')}</a>
                        <LocaleSwitcher className="hidden sm:inline-flex" />
                        <a
                            href="#contact"
                            className="inline-flex items-center gap-1 h-9 px-4 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-sm font-medium hover:brightness-110"
                        >
                            {t('nav.forInstitutions')} <ArrowRight className="size-3.5" />
                        </a>
                    </nav>
                </div>
            </header>

            <main>
                <section id="directory">
                    <DirectoryClient instances={instances as PublicInstance[]} categories={categories} />
                </section>

                <FeaturesSection />
                <HowItWorksSection />
                <UseCasesSection />
                <CTASection />
            </main>

            <footer className="border-t border-[var(--border)] mt-2">
                <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                    <div>
                        <div className="inline-flex items-center gap-2 font-semibold">
                            <span className="size-7 rounded-lg gradient-brand grid place-items-center text-white text-xs font-bold">AK</span>
                            AKD-MI
                        </div>
                        <p className="muted mt-2 max-w-xs">
                            {t('footer.tagline')}
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2">{t('footer.exploreTitle')}</h4>
                        <ul className="space-y-1.5 muted">
                            <li><a href="#directory" className="hover:text-[var(--ink)]">{t('footer.exploreSearch')}</a></li>
                            <li><a href="#features" className="hover:text-[var(--ink)]">{t('footer.explorePlatform')}</a></li>
                            <li><a href="#how" className="hover:text-[var(--ink)]">{t('footer.exploreHow')}</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2">{t('footer.forInstitutionsTitle')}</h4>
                        <ul className="space-y-1.5 muted">
                            <li><a href="#contact" className="hover:text-[var(--ink)]">{t('footer.requestDemo')}</a></li>
                            <li><a href="mailto:hello@akd-mi.com" className="hover:text-[var(--ink)]">hello@akd-mi.com</a></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-[var(--border)]">
                    <div className="max-w-6xl mx-auto px-6 py-4 text-xs muted flex flex-wrap items-center justify-between gap-2">
                        <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
                        <p>{t('footer.builtFor')}</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// Marketing sections
// ─────────────────────────────────────────────────────────────────────────────

async function FeaturesSection() {
    const t = await getTranslations('portal.publicDirectory.features');
    const features = [
        { icon: Layers, title: t('modular.title'), body: t('modular.body') },
        { icon: ShieldCheck, title: t('secure.title'), body: t('secure.body') },
        { icon: Cloud, title: t('cloud.title'), body: t('cloud.body') },
        { icon: BarChart3, title: t('insights.title'), body: t('insights.body') },
        { icon: Users, title: t('multiRole.title'), body: t('multiRole.body') },
        { icon: Workflow, title: t('integrate.title'), body: t('integrate.body') },
    ];
    return (
        <section id="features" className="border-t border-[var(--border)] bg-[var(--panel)]/40">
            <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-medium">
                        {t('badge')}
                    </div>
                    <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
                        {t('title')}
                    </h2>
                    <p className="mt-3 muted">
                        {t('subtitle')}
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {features.map((f) => (
                        <div key={f.title} className="card p-5">
                            <div className="size-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 grid place-items-center">
                                <f.icon className="size-5" />
                            </div>
                            <h3 className="mt-4 font-semibold">{f.title}</h3>
                            <p className="mt-1.5 text-sm muted">{f.body}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

async function HowItWorksSection() {
    const t = await getTranslations('portal.publicDirectory.howItWorks');
    const steps = [
        { n: 1, title: t('step1.title'), body: t('step1.body') },
        { n: 2, title: t('step2.title'), body: t('step2.body') },
        { n: 3, title: t('step3.title'), body: t('step3.body') },
        { n: 4, title: t('step4.title'), body: t('step4.body') },
    ];
    return (
        <section id="how" className="border-t border-[var(--border)]">
            <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-xs font-medium">
                        {t('badge')}
                    </div>
                    <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
                        {t('title')}
                    </h2>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {steps.map((s) => (
                        <div key={s.n} className="card p-5 relative overflow-hidden">
                            <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-indigo-500/30 to-violet-500/30">
                                {String(s.n).padStart(2, '0')}
                            </div>
                            <h3 className="mt-2 font-semibold">{s.title}</h3>
                            <p className="mt-1.5 text-sm muted">{s.body}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

async function UseCasesSection() {
    const t = await getTranslations('portal.publicDirectory.useCases');
    const items = [
        { icon: Server, title: t('schools.title'), points: t.raw('schools.points') as string[] },
        { icon: Rocket, title: t('universities.title'), points: t.raw('universities.points') as string[] },
        { icon: Users, title: t('trainingCentres.title'), points: t.raw('trainingCentres.points') as string[] },
    ];
    return (
        <section className="border-t border-[var(--border)] bg-[var(--panel)]/40">
            <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-medium">
                        {t('badge')}
                    </div>
                    <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
                        {t('title')}
                    </h2>
                </div>
                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
                    {items.map((it) => (
                        <div key={it.title} className="card p-5">
                            <div className="size-10 rounded-xl gradient-brand text-white grid place-items-center">
                                <it.icon className="size-5" />
                            </div>
                            <h3 className="mt-4 font-semibold">{it.title}</h3>
                            <ul className="mt-3 space-y-1.5 text-sm">
                                {it.points.map((p) => (
                                    <li key={p} className="flex items-start gap-2">
                                        <Check className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                                        <span className="muted">{p}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

async function CTASection() {
    const t = await getTranslations('portal.publicDirectory.cta');
    return (
        <section id="contact" className="border-t border-[var(--border)]">
            <div className="max-w-6xl mx-auto px-6 py-16 sm:py-20">
                <div className="relative overflow-hidden rounded-3xl gradient-brand p-8 sm:p-12 text-white">
                    <div className="absolute inset-0 [background-image:radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
                    <div className="relative max-w-2xl">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                            {t('title')}
                        </h2>
                        <p className="mt-3 text-white/90">
                            {t('body')}
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <a
                                href="mailto:hello@akd-mi.com?subject=AKD-MI%20-%20Institution%20enquiry"
                                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-indigo-700 font-medium hover:brightness-95"
                            >
                                <Mail className="size-4" /> {t('getInTouch')}
                            </a>
                            <a
                                href="#features"
                                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-white/40 text-white font-medium hover:bg-white/10"
                            >
                                {t('seeIncluded')}
                            </a>
                        </div>
                        <p className="mt-4 text-xs text-white/70">
                            {t('footnote')}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
