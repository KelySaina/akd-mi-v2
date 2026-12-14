'use client';
import { useTranslations } from 'next-intl';
import { MessagesView } from '@/components/MessagesView';

export default function AdminMessagesPage() {
    const t = useTranslations('admin');
    return <MessagesView title={t('messages.title')} />;
}
