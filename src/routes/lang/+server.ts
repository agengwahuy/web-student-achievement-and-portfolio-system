import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isLang, safePath } from '$lib/i18n';

export const POST: RequestHandler = async ({ request, cookies, url }) => {
	const form = await request.formData();
	const lang = form.get('lang');
	const redirectTo = String(form.get('redirectTo') ?? url.pathname);
	if (!isLang(lang)) throw redirect(303, safePath(redirectTo));
	cookies.set('lang', lang, {
		path: '/',
		maxAge: 365 * 24 * 60 * 60,
		sameSite: 'lax'
	});
	throw redirect(303, safePath(redirectTo));
};
