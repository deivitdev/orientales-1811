/** The language in use and the function that picks a text from an [English, Spanish] pair. */
export type Text = readonly string[] | string;

export const locale = { lang: 'es' as 'es' | 'en' };
export const tr = (s: Text): string => Array.isArray(s) ? s[locale.lang === 'es' ? 1 : 0] : s as string;
