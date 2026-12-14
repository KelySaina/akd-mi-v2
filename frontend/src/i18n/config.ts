export const locales = ['fr', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fr';
export const localeCookieName = 'NEXT_LOCALE';

export const NAMESPACES = ['common', 'landing', 'auth', 'admin', 'student', 'teacher', 'shared'] as const;
export type Namespace = (typeof NAMESPACES)[number];
