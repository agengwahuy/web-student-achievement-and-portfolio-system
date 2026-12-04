import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import {
	achievements,
	categories,
	experiences,
	students
} from '$lib/server/db/schema';

export const load: PageServerLoad = async ({ params, locals }) => {
	const student = db
		.select()
		.from(students)
		.where(eq(students.nim, params.nim))
		.get();
	if (!student) throw error(404);
	const isOwner = locals.student?.id === student.id;
	const isAdmin = locals.user?.role === 'admin';
	if (!student.isPublic && !isOwner && !isAdmin) throw error(404);

	const categoryRows = db.select().from(categories).all();
	const achievementRows = db
		.select({ achievement: achievements, category: categories })
		.from(achievements)
		.innerJoin(categories, eq(achievements.categoryId, categories.id))
		.where(
			and(
				eq(achievements.studentId, student.id),
				eq(achievements.status, 'verified')
			)
		)
		.all();
	const experienceRows = db
		.select()
		.from(experiences)
		.where(eq(experiences.studentId, student.id))
		.all();
	return {
		student,
		categoryRows,
		achievementRows,
		experienceRows,
		isOwner,
		isPublic: student.isPublic
	};
};
