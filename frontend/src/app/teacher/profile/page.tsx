'use client';
import { useTranslations } from 'next-intl';
import { SelfProfile } from '@/components/SelfProfile';

export default function TeacherProfilePage() {
  const t = useTranslations('teacher');
  return <SelfProfile title={t('profile.title')} />;
}
