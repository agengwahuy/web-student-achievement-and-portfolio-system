import { error } from '@sveltejs/kit';
import { and, eq, ne } from 'drizzle-orm';
import {
	achievementStorySchema,
	achievementSubmissionSchema
} from '../../validators';
import { db } from '../db';
import { achievements, categories, documents, students } from '../db/schema';
import { deleteLocalFile, inspectDocument, storeDocument } from '../files';
import { createRateLimiter } from '../rate-limit';
import {
	checkCredentialUrl,
	computeFlags,
	isJunkText,
	normalizeText,
	shiftYears,
	todayJakarta
} from '../screening';

type Student = typeof students.$inferSelect;
type Errors = Record<string, string[]>;
type SubmissionResult =
	{ ok: true; id: number } | { ok: false; errors: Errors };
type StoryResult =
	{ ok: true } | { ok: false; errors: Partial<Record<'deskripsi', string[]>> };
type Values = Record<string, string>;

const submissionLimiter = createRateLimiter({
	max: 5,
	windowMs: 60 * 60 * 1000
});
const INVALID_TEXT =
	'Judul/penyelenggara tampak tidak wajar. Tulis sesuai yang tertera di sertifikat.';

function addError(errors: Errors, field: string, message: string) {
	(errors[field] ??= []).push(message);
}

function zodErrors(issues: { path: PropertyKey[]; message: string }[]): Errors {
	const errors: Errors = {};
	for (const issue of issues) {
		const field = String(issue.path[0] ?? 'form');
		addError(errors, field, issue.message);
	}
	return errors;
}

function checkDate(eventDate: string, today: string, errors: Errors) {
	if (eventDate > today) {
		addError(
			errors,
			'tanggalKegiatan',
			'Tanggal kegiatan tidak boleh di masa depan.'
		);
	}
	if (eventDate < shiftYears(today, -10)) {
		addError(
			errors,
			'tanggalKegiatan',
			'Tanggal kegiatan maksimal 10 tahun lalu.'
		);
	}
}

function checkJunkFields(values: {
	namaKegiatan: string;
	penyelenggara: string;
	peringkat: string;
}) {
	const errors: Errors = {};
	for (const field of ['namaKegiatan', 'penyelenggara', 'peringkat'] as const) {
		if (isJunkText(values[field])) addError(errors, field, INVALID_TEXT);
	}
	if (
		normalizeText(values.namaKegiatan) === normalizeText(values.penyelenggara)
	) {
		addError(
			errors,
			'namaKegiatan',
			'Judul kegiatan tidak boleh sama dengan penyelenggara.'
		);
	}
	return errors;
}

function getDuplicateErrors(input: {
	studentId: number;
	title: string;
	eventDate: string;
	credentialUrl: string;
	sha256: string | null;
	excludeId?: number;
}) {
	const errors: Errors = {};
	const exclude = input.excludeId
		? ne(achievements.id, input.excludeId)
		: undefined;
	const matchingUrl = db
		.select({ id: achievements.id, studentId: achievements.studentId })
		.from(achievements)
		.where(and(eq(achievements.credentialUrl, input.credentialUrl), exclude))
		.all();
	for (const row of matchingUrl) {
		if (row.studentId === input.studentId) {
			addError(
				errors,
				'credentialUrl',
				`Prestasi ini sudah kamu ajukan. Pengajuan lama: /achievements/${row.id}`
			);
		} else {
			addError(
				errors,
				'credentialUrl',
				'Tautan kredensial ini sudah dipakai pengguna lain.'
			);
		}
	}

	if (input.sha256) {
		const matchingFiles = db
			.select({
				achievementId: documents.achievementId,
				studentId: achievements.studentId
			})
			.from(documents)
			.innerJoin(achievements, eq(achievements.id, documents.achievementId))
			.where(eq(documents.sha256, input.sha256))
			.all()
			.filter((row) => row.achievementId !== input.excludeId);
		for (const row of matchingFiles) {
			if (row.studentId === input.studentId) {
				addError(
					errors,
					'certificate',
					`Prestasi ini sudah kamu ajukan. Pengajuan lama: /achievements/${row.achievementId}`
				);
			} else {
				addError(
					errors,
					'certificate',
					'File sertifikat ini sudah pernah diunggah pengguna lain.'
				);
			}
		}
	}

	const sameDateRows = db
		.select({ id: achievements.id, namaKegiatan: achievements.namaKegiatan })
		.from(achievements)
		.where(
			and(
				eq(achievements.studentId, input.studentId),
				eq(achievements.tanggalKegiatan, input.eventDate),
				exclude
			)
		)
		.all();
	const sameTitle = sameDateRows.find(
		(row) => normalizeText(row.namaKegiatan) === normalizeText(input.title)
	);
	if (sameTitle) {
		addError(
			errors,
			'namaKegiatan',
			`Prestasi ini sudah kamu ajukan. Pengajuan lama: /achievements/${sameTitle.id}`
		);
	}
	return errors;
}

function mergeErrors(...sources: Errors[]): Errors {
	const errors: Errors = {};
	for (const source of sources) {
		for (const [field, messages] of Object.entries(source)) {
			for (const message of messages) addError(errors, field, message);
		}
	}
	return errors;
}

function validateInput(values: Values) {
	const parsed = achievementSubmissionSchema.safeParse(values);
	if (!parsed.success)
		return { data: null, errors: zodErrors(parsed.error.issues) };

	const urlCheck = checkCredentialUrl(parsed.data.credentialUrl);
	const errors: Errors = {};
	if (!urlCheck.ok) addError(errors, 'credentialUrl', urlCheck.reason);
	if (
		!db
			.select({ id: categories.id })
			.from(categories)
			.where(eq(categories.id, parsed.data.categoryId))
			.get()
	) {
		addError(errors, 'categoryId', 'Pilih kategori yang tersedia.');
	}
	const today = todayJakarta();
	checkDate(parsed.data.tanggalKegiatan, today, errors);
	const junkErrors = checkJunkFields(parsed.data);

	if (!urlCheck.ok || Object.keys(errors).length > 0) {
		return { data: null, errors: mergeErrors(errors, junkErrors) };
	}
	return {
		data: {
			...parsed.data,
			credentialUrl: urlCheck.normalized,
			host: urlCheck.host,
			flags: computeFlags(
				{
					host: urlCheck.host,
					level: parsed.data.tingkat,
					eventDate: parsed.data.tanggalKegiatan
				},
				today
			),
			declaredAt: new Date()
		},
		errors: junkErrors
	};
}

function isCertificate(document: typeof documents.$inferSelect) {
	return document.jenis === 'certificate' || document.jenis === 'award';
}

export async function submitAchievement(
	student: Student,
	values: Values,
	file: File | null
): Promise<SubmissionResult> {
	if (!submissionLimiter.hit(String(student.id))) {
		return {
			ok: false,
			errors: {
				form: ['Terlalu banyak pengajuan. Coba lagi beberapa saat lagi.']
			}
		};
	}

	const validated = validateInput(values);
	const prepared = file ? await inspectDocument(file) : null;
	const errors = { ...validated.errors };
	if (!file) addError(errors, 'certificate', 'Sertifikat wajib diunggah.');
	else if (!prepared) {
		addError(
			errors,
			'certificate',
			'Gunakan PDF, JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.'
		);
	}
	const data = validated.data;
	if (Object.keys(errors).length > 0 || !data || !prepared) {
		return { ok: false, errors };
	}

	const duplicateErrors = getDuplicateErrors({
		studentId: student.id,
		title: data.namaKegiatan,
		eventDate: data.tanggalKegiatan,
		credentialUrl: data.credentialUrl,
		sha256: prepared.sha256
	});
	if (Object.keys(duplicateErrors).length > 0) {
		return { ok: false, errors: duplicateErrors };
	}

	const stored = await storeDocument(prepared);
	try {
		const id = db.transaction((tx) => {
			const now = new Date();
			const result = tx
				.insert(achievements)
				.values({
					studentId: student.id,
					namaKegiatan: data.namaKegiatan,
					tingkat: data.tingkat,
					penyelenggara: data.penyelenggara,
					tanggalKegiatan: data.tanggalKegiatan,
					categoryId: data.categoryId,
					peringkat: data.peringkat,
					deskripsi: data.deskripsi ?? null,
					credentialUrl: data.credentialUrl,
					credentialId: data.credentialId || null,
					declaredAt: data.declaredAt,
					flags: JSON.stringify(data.flags),
					status: 'pending',
					createdAt: now,
					updatedAt: now
				})
				.run();
			const achievementId = Number(result.lastInsertRowid);
			tx.insert(documents)
				.values({
					achievementId,
					jenis: 'certificate',
					namaAsli: stored.originalName,
					pathTersimpan: stored.path,
					mime: stored.mime,
					ukuran: stored.size,
					sha256: stored.sha256,
					createdAt: now
				})
				.run();
			return achievementId;
		});
		return { ok: true, id };
	} catch (cause) {
		await deleteLocalFile(stored.path);
		throw cause;
	}
}

export async function updateAchievement(
	student: Student,
	id: number,
	values: Values,
	file: File | null
): Promise<SubmissionResult> {
	const existing = db
		.select()
		.from(achievements)
		.where(and(eq(achievements.id, id), eq(achievements.studentId, student.id)))
		.get();
	if (!existing) error(404, 'Prestasi tidak ditemukan');

	if (!submissionLimiter.hit(String(student.id))) {
		return {
			ok: false,
			errors: {
				form: ['Terlalu banyak pengajuan. Coba lagi beberapa saat lagi.']
			}
		};
	}

	const validated = validateInput(values);
	const hasNewFile = Boolean(file && file.size > 0);
	const prepared = hasNewFile && file ? await inspectDocument(file) : null;
	const errors = { ...validated.errors };
	if (hasNewFile && !prepared) {
		addError(
			errors,
			'certificate',
			'Gunakan PDF, JPG, PNG, atau WebP dengan ukuran maksimal 5 MB.'
		);
	}
	const oldCertificates = db
		.select()
		.from(documents)
		.where(eq(documents.achievementId, id))
		.all()
		.filter(isCertificate);
	if (!prepared && oldCertificates.length === 0) {
		addError(errors, 'certificate', 'Sertifikat wajib diunggah.');
	}
	const data = validated.data;
	if (Object.keys(errors).length > 0 || !data) {
		return { ok: false, errors };
	}

	const duplicateErrors = getDuplicateErrors({
		studentId: student.id,
		title: data.namaKegiatan,
		eventDate: data.tanggalKegiatan,
		credentialUrl: data.credentialUrl,
		sha256: prepared?.sha256 ?? null,
		excludeId: id
	});
	if (Object.keys(duplicateErrors).length > 0) {
		return { ok: false, errors: duplicateErrors };
	}

	const stored = prepared ? await storeDocument(prepared) : null;
	try {
		db.transaction((tx) => {
			const now = new Date();
			tx.update(achievements)
				.set({
					namaKegiatan: data.namaKegiatan,
					tingkat: data.tingkat,
					penyelenggara: data.penyelenggara,
					tanggalKegiatan: data.tanggalKegiatan,
					categoryId: data.categoryId,
					peringkat: data.peringkat,
					credentialUrl: data.credentialUrl,
					credentialId: data.credentialId || null,
					declaredAt: data.declaredAt,
					flags: JSON.stringify(data.flags),
					status: 'pending',
					catatanAdmin: null,
					verifiedBy: null,
					verifiedAt: null,
					updatedAt: now
				})
				.where(eq(achievements.id, id))
				.run();
			if (stored) {
				tx.insert(documents)
					.values({
						achievementId: id,
						jenis: 'certificate',
						namaAsli: stored.originalName,
						pathTersimpan: stored.path,
						mime: stored.mime,
						ukuran: stored.size,
						sha256: stored.sha256,
						createdAt: now
					})
					.run();
			}
		});
		return { ok: true, id };
	} catch (cause) {
		if (stored) await deleteLocalFile(stored.path);
		throw cause;
	}
}

export function updateAchievementStory(
	student: Student,
	id: number,
	description: string
): StoryResult {
	const existing = db
		.select({ id: achievements.id })
		.from(achievements)
		.where(and(eq(achievements.id, id), eq(achievements.studentId, student.id)))
		.get();
	if (!existing) error(404, 'Prestasi tidak ditemukan');

	const parsed = achievementStorySchema.safeParse({ deskripsi: description });
	if (!parsed.success) {
		return {
			ok: false,
			errors: parsed.error.flatten().fieldErrors
		};
	}

	db.update(achievements)
		.set({
			deskripsi: parsed.data.deskripsi || null,
			updatedAt: new Date()
		})
		.where(eq(achievements.id, id))
		.run();
	return { ok: true };
}
