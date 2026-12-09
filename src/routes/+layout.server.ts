import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => ({
	user: locals.user
		? {
				email: locals.user.email,
				role: locals.user.role,
				name: locals.student?.nama?.trim() || locals.user.email.split('@')[0] || 'User'
			}
		: null,
	lang: locals.lang
});
