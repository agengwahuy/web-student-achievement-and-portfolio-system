import { error, fail, redirect } from '@sveltejs/kit';
import { and, eq, or } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { LABELS, REJECTION_REASONS } from '#lib/constants';
import { db } from '#lib/server/db';
import {
	achievements,
	activityLogs,
	categories,
	documents,
	notifications,
	students
} from '#lib/server/db/schema';
import {
	requireAdmin,
	requireStaff,
	requireVerifier
} from '#lib/server/guards';
import { parseFlags } from '#lib/server/screening';
import { deleteLocalFile } from '#lib/server/files';

function getCredentialHost(value: string | null) {
	if (!value) return null;
	try {
		return new URL(value).hostname;
	} catch {
		return null;
	}
}

export const load: PageServerLoad = ({ params, locals }) => {
	requireStaff(locals);
	const id = Number(params.id);
	const row = db
		.select({ achievement: achievements, student: students })
		.from(achievements)
		.innerJoin(students, eq(achievements.studentId, students.id))
		.where(eq(achievements.id, id))
		.get();
	if (!row) error(404);
	const category = db
		.select()
		.from(categories)
		.where(eq(categories.id, row.achievement.categoryId))
		.get();
	const files = db
		.select()
		.from(documents)
		.where(eq(documents.achievementId, id))
		.all();
	return {
		...row,
		category: category ?? null,
		documents: files,
		flags: parseFlags(row.achievement.flags),
		credentialHost: getCredentialHost(row.achievement.credentialUrl),
		rejectionReasons: REJECTION_REASONS,
		canDecide: locals.user?.role === 'verifier',
		canDelete: locals.user?.role === 'admin'
	};
};

export const actions: Actions = {
	delete: async ({ params, locals }) => {
		const admin = requireAdmin(locals);
		const id = Number(params.id);
		if (!Number.isSafeInteger(id) || id < 1) error(404);
		const achievement = db
			.select()
			.from(achievements)
			.where(eq(achievements.id, id))
			.get();
		if (!achievement) error(404);
		const files = db
			.select()
			.from(documents)
			.where(eq(documents.achievementId, id))
			.all();
		const deleted = db.transaction((tx) => {
			const result = tx
				.delete(achievements)
				.where(eq(achievements.id, id))
				.run();
			if (result.changes !== 1) return false;
			tx.insert(activityLogs)
				.values({
					actorId: admin.id,
					action: 'achievement_deleted',
					entityType: 'achievement',
					entityId: String(id),
					studentId: achievement.studentId,
					meta: JSON.stringify({ reason: 'admin_moderation' }),
					createdAt: new Date()
				})
				.run();
			return true;
		});
		if (!deleted)
			return fail(404, { verificationError: 'Prestasi tidak ditemukan.' });
		await Promise.all(files.map((file) => deleteLocalFile(file.pathTersimpan)));
		throw redirect(303, '/admin/verification');
	},
	approve: async ({ params, locals }) => {
		const verifier = requireVerifier(locals);
		const id = Number(params.id);
		const achievement = db
			.select()
			.from(achievements)
			.where(eq(achievements.id, id))
			.get();
		if (!achievement) error(404);
		if (achievement.status !== 'pending') {
			return fail(400, { verificationError: 'Pengajuan ini sudah ditinjau.' });
		}
		const certificate = db
			.select({ id: documents.id })
			.from(documents)
			.where(
				and(
					eq(documents.achievementId, id),
					or(eq(documents.jenis, 'certificate'), eq(documents.jenis, 'award'))
				)
			)
			.get();
		if (!certificate || !achievement.credentialUrl) {
			return fail(400, {
				verificationError:
					'Pengajuan harus memiliki sertifikat atau piagam dan tautan kredensial.'
			});
		}
		const owner = db
			.select()
			.from(students)
			.where(eq(students.id, achievement.studentId))
			.get();
		if (!owner) error(404);
		if (owner.userId === verifier.id) error(403, 'Akses ditolak');
		const decided = db.transaction((tx) => {
			const result = tx
				.update(achievements)
				.set({
					status: 'verified',
					catatanAdmin: null,
					reviewNote: null,
					verifiedBy: verifier.id,
					reviewedBy: verifier.id,
					verifiedAt: new Date(),
					updatedAt: new Date()
				})
				.where(and(eq(achievements.id, id), eq(achievements.status, 'pending')))
				.run();
			if (result.changes !== 1) return false;
			tx.insert(notifications)
				.values({
					userId: owner.userId,
					type: 'achievement_verified',
					achievementId: id,
					params: JSON.stringify({ title: achievement.namaKegiatan }),
					createdAt: new Date()
				})
				.run();
			tx.insert(activityLogs)
				.values({
					actorId: verifier.id,
					action: 'achievement_verified',
					entityType: 'achievement',
					entityId: String(id),
					studentId: owner.id,
					meta: JSON.stringify({ status: { from: 'pending', to: 'verified' } }),
					createdAt: new Date()
				})
				.run();
			return true;
		});
		if (!decided)
			return fail(400, { verificationError: 'Pengajuan ini sudah ditinjau.' });
		throw redirect(303, '/admin/verification');
	},
	reject: async ({ request, params, locals }) => {
		const verifier = requireVerifier(locals);
		const id = Number(params.id);
		const achievement = db
			.select()
			.from(achievements)
			.where(eq(achievements.id, id))
			.get();
		if (!achievement) error(404);
		if (achievement.status !== 'pending') {
			return fail(400, { verificationError: 'Pengajuan ini sudah ditinjau.' });
		}

		const form = await request.formData();
		const reasonValue = form.get('reason');
		const reason = REJECTION_REASONS.find((value) => value === reasonValue);
		const note = String(form.get('note') ?? '').trim();
		if (!reason) {
			return fail(400, { verificationError: 'Pilih alasan penolakan.' });
		}
		if (reason === 'other' && !note) {
			return fail(400, {
				verificationError: 'Catatan wajib diisi untuk alasan Lainnya.'
			});
		}
		if (note.length > 1000) {
			return fail(400, {
				verificationError: 'Catatan maksimal 1000 karakter.'
			});
		}
		const adminNote = note
			? `${LABELS.rejectionReason[reason]}: ${note}`
			: LABELS.rejectionReason[reason];
		const owner = db
			.select()
			.from(students)
			.where(eq(students.id, achievement.studentId))
			.get();
		if (!owner) error(404);
		if (owner.userId === verifier.id) error(403, 'Akses ditolak');
		const decided = db.transaction((tx) => {
			const result = tx
				.update(achievements)
				.set({
					status: 'rejected',
					catatanAdmin: adminNote,
					reviewNote: adminNote,
					verifiedBy: verifier.id,
					reviewedBy: verifier.id,
					verifiedAt: new Date(),
					updatedAt: new Date()
				})
				.where(and(eq(achievements.id, id), eq(achievements.status, 'pending')))
				.run();
			if (result.changes !== 1) return false;
			tx.insert(notifications)
				.values({
					userId: owner.userId,
					type: 'achievement_rejected',
					achievementId: id,
					params: JSON.stringify({
						title: achievement.namaKegiatan,
						note: adminNote
					}),
					createdAt: new Date()
				})
				.run();
			tx.insert(activityLogs)
				.values({
					actorId: verifier.id,
					action: 'achievement_rejected',
					entityType: 'achievement',
					entityId: String(id),
					studentId: owner.id,
					meta: JSON.stringify({ status: { from: 'pending', to: 'rejected' } }),
					createdAt: new Date()
				})
				.run();
			return true;
		});
		if (!decided)
			return fail(400, { verificationError: 'Pengajuan ini sudah ditinjau.' });
		throw redirect(303, '/admin/verification');
	}
};
