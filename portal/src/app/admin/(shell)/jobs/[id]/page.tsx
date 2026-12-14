'use client';
import Link from 'next/link';
import { use } from 'react';
import { useTranslations } from 'next-intl';
import { PageHeader, Button } from '@/components/AdminShell';
import { JobRunner } from '@/components/JobRunner';
import { ArrowLeft } from 'lucide-react';

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const t = useTranslations('portal.jobDetail');
    return (
        <>
            <PageHeader
                title={t('title')}
                subtitle={id}
                action={
                    <Link href="/admin/jobs">
                        <Button variant="ghost"><ArrowLeft className="size-4" /> {t('back')}</Button>
                    </Link>
                }
            />
            <div className="p-6">
                <JobRunner jobId={id} />
            </div>
        </>
    );
}
