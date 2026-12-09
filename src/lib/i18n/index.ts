import { id, type MessageKey } from './id';
import { en } from './en';

export const LANGS = ['id', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export type { MessageKey } from './id';

const dictionaries: Record<Lang, Record<MessageKey, string>> = { id, en };

export function isLang(value: unknown): value is Lang {
	return typeof value === 'string' && LANGS.includes(value as Lang);
}

export function translate(
	lang: Lang,
	key: MessageKey,
	params: Record<string, string | number> = {}
) {
	return dictionaries[lang][key].replace(/\{(\w+)\}/g, (_, name: string) =>
		String(params[name] ?? `{${name}}`)
	);
}

export function detectLang(
	cookie: string | undefined,
	acceptLanguage: string | null
): Lang {
	if (isLang(cookie)) return cookie;
	return acceptLanguage?.toLowerCase().startsWith('en') ? 'en' : 'id';
}

export function safePath(value: string | null | undefined) {
	return value && /^\/(?![\\/])/.test(value) ? value : '/';
}
