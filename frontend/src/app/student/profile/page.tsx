'use client';
import { useTranslations } from 'next-intl';
import { SelfProfile } from '@/components/SelfProfile';

export default function StudentProfilePage() {
  const t = useTranslations('student');
  return <SelfProfile title={t('profile.title')} />;
}
