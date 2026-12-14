import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { defaultLocale, locales, localeCookieName, NAMESPACES, type Locale } from './config';

async function loadMessages(locale: Locale) {
    const entries = await Promise.all(
        NAMESPACES.map(async (ns) => {
            const mod = await import(`../../messages/${locale}/${ns}.json`);
            return [ns, mod.default] as const;
        }),
    );
    return Object.fromEntries(entries);
}

export default getRequestConfig(async () => {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get(localeCookieName)?.value;
    const locale: Locale = (locales as readonly string[]).includes(cookieLocale ?? '')
        ? (cookieLocale as Locale)
        : defaultLocale;

    return {
        locale,
        messages: await loadMessages(locale),
    };
});
