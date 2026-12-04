import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => ({
	user: locals.user
		? { email: locals.user.email, role: locals.user.role }
		: null,
	student: locals.student ? { nim: locals.student.nim } : null
});
