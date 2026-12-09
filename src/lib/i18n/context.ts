import { getContext, setContext } from 'svelte';
import { translate, type Lang, type MessageKey } from './index';

const KEY = Symbol('lang');

export function provideLang(getLang: () => Lang) {
	setContext(KEY, getLang);
}

export function useT() {
	const getLang = getContext<() => Lang>(KEY);
	return (key: MessageKey, params?: Record<string, string | number>) =>
		translate(getLang(), key, params);
}
