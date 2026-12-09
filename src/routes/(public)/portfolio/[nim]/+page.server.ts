import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import {
	achievements,
	bookmarks,
	categories,
	experiences,
	students
} from '$lib/server/db/schema';
import { fail, redirect, type Actions } from '@sveltejs/kit';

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
		isPublic: student.isPublic,
		isBookmarked: locals.user
			? Boolean(
					db
						.select()
						.from(bookmarks)
						.where(
							and(
								eq(bookmarks.userId, locals.user.id),
								eq(bookmarks.studentId, student.id)
							)
						)
						.get()
				)
			: false,
		canBookmark: Boolean(locals.user && locals.user.id !== student.userId)
	};
};

export const actions: Actions = {
	toggleBookmark: async ({ params, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		if (!params.nim) throw error(404);
		const student = db
			.select()
			.from(students)
			.where(eq(students.nim, params.nim))
			.get();
		if (!student || !student.isPublic) throw error(404);
		if (student.userId === locals.user.id)
			return fail(400, {
				bookmarkError: 'Anda tidak dapat menyimpan portofolio sendiri.'
			});
		const existing = db
			.select()
			.from(bookmarks)
			.where(
				and(
					eq(bookmarks.userId, locals.user.id),
					eq(bookmarks.studentId, student.id)
				)
			)
			.get();
		if (existing) {
			db.delete(bookmarks)
				.where(
					and(
						eq(bookmarks.userId, locals.user.id),
						eq(bookmarks.studentId, student.id)
					)
				)
				.run();
		} else {
			db.insert(bookmarks)
				.values({
					userId: locals.user.id,
					studentId: student.id,
					createdAt: new Date()
				})
				.run();
		}
		return { success: true };
	}
};
