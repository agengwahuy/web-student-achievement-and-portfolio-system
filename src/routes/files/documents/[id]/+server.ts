import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/db';
import { achievements, documents, students } from '$lib/server/db/schema';
import { streamLocalFile } from '$lib/server/files';

export const GET: RequestHandler = async ({ params, locals }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) throw error(404);
	const document = db
		.select()
		.from(documents)
		.where(eq(documents.id, id))
		.get();
	if (!document) throw error(404);
	if (document.experienceId) throw error(404);
	if (!document.achievementId) throw error(404);
	const achievement = db
		.select()
		.from(achievements)
		.where(eq(achievements.id, document.achievementId))
		.get();
	if (!achievement) throw error(404);
	if (!locals.user) {
		if (
			!document.isPublic ||
			document.jenis !== 'event_photo' ||
			achievement.status !== 'verified'
		)
			throw error(404);
		const owner = db
			.select()
			.from(students)
			.where(eq(students.id, achievement.studentId))
			.get();
		if (!owner?.isPublic) throw error(404);
	} else if (
		locals.user.role !== 'admin' &&
		locals.user.role !== 'verifier' &&
		achievement.studentId !== locals.student?.id
	) {
		throw error(404);
	}
	return new Response(streamLocalFile(document.pathTersimpan), {
		headers: {
			'Content-Type': document.mime,
			'Content-Disposition': 'inline',
			'X-Content-Type-Options': 'nosniff',
			'Cache-Control': 'private, no-cache'
		}
	});
};
