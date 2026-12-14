'use client';
import { useTranslations } from 'next-intl';
import { MessagesView } from '@/components/MessagesView';

export default function TeacherMessagesPage() {
    const t = useTranslations('teacher');
    return <MessagesView title={t('messages.title')} />;
}
