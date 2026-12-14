'use client';
import { useTranslations } from 'next-intl';
import { MessagesView } from '@/components/MessagesView';

export default function StudentMessagesPage() {
    const t = useTranslations('student');
    return <MessagesView title={t('messages.title')} />;
}
