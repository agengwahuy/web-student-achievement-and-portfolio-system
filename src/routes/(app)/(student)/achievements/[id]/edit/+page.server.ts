import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireStudent, getOwnedAchievement } from '$lib/server/guards';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/db/schema';
import { parseStringFields } from '$lib/server/forms';
import { updateAchievement } from '$lib/server/queries/submission';

export const load: PageServerLoad = ({ params, locals }) => {
	const student = requireStudent(locals);
	return {
		achievement: getOwnedAchievement(student.id, Number(params.id)),
		categories: db.select().from(categories).all()
	};
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		const student = requireStudent(locals);
		const form = await request.formData();
		const values = parseStringFields(form);
		const file = form.get('certificate');
		const result = await updateAchievement(
			student,
			Number(params.id),
			values,
			file instanceof File ? file : null
		);
		if (!result.ok) return fail(400, { errors: result.errors, values });
		throw redirect(303, `/achievements/${result.id}`);
	}
};
