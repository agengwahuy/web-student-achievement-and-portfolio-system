import {
	check,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable(
	'users',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		email: text('email').notNull().unique(),
		passwordHash: text('passwordHash').notNull(),
		role: text('role', { enum: ['student', 'verifier', 'admin'] })
			.notNull()
			.default('student'),
		isActive: integer('isActive', { mode: 'boolean' }).notNull().default(true),
		deactivatedAt: integer('deactivatedAt', { mode: 'timestamp_ms' }),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [index('users_role_idx').on(table.role)]
);

export const sessions = sqliteTable('sessions', {
	id: text('id').primaryKey(),
	userId: integer('userId')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull()
});

export const students = sqliteTable(
	'students',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: integer('userId')
			.notNull()
			.unique()
			.references(() => users.id, { onDelete: 'cascade' }),
		nama: text('nama').notNull(),
		nim: text('nim').notNull().unique(),
		programStudi: text('programStudi').notNull(),
		fakultas: text('fakultas').notNull(),
		email: text('email').notNull(),
		fotoPath: text('fotoPath'),
		headline: text('headline'),
		noHp: text('noHp').notNull().default(''),
		angkatan: text('angkatan').notNull().default(''),
		bio: text('bio').notNull().default(''),
		linkedinUrl: text('linkedinUrl').notNull().default(''),
		isPublic: integer('isPublic', { mode: 'boolean' }).notNull().default(false),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('students_name_idx').on(table.nama),
		index('students_programStudi_idx').on(table.programStudi)
	]
);

export const categories = sqliteTable('categories', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	kode: text('kode').notNull().unique(),
	nama: text('nama').notNull()
});

export const achievements = sqliteTable(
	'achievements',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		studentId: integer('studentId')
			.notNull()
			.references(() => students.id, { onDelete: 'cascade' }),
		namaKegiatan: text('namaKegiatan').notNull(),
		tingkat: text('tingkat', {
			enum: ['campus', 'city', 'province', 'national', 'international']
		}).notNull(),
		penyelenggara: text('penyelenggara').notNull(),
		tanggalKegiatan: text('tanggalKegiatan').notNull(),
		categoryId: integer('categoryId')
			.notNull()
			.references(() => categories.id),
		peringkat: text('peringkat').notNull(),
		deskripsi: text('deskripsi'),
		credentialUrl: text('credentialUrl'),
		credentialId: text('credentialId'),
		declaredAt: integer('declaredAt', { mode: 'timestamp_ms' }),
		flags: text('flags').notNull().default('[]'),
		status: text('status', { enum: ['pending', 'verified', 'rejected'] })
			.notNull()
			.default('pending'),
		catatanAdmin: text('catatanAdmin'),
		reviewNote: text('reviewNote'),
		verifiedBy: integer('verifiedBy').references(() => users.id),
		reviewedBy: integer('reviewedBy').references(() => users.id),
		verifiedAt: integer('verifiedAt', { mode: 'timestamp_ms' }),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
		updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('achievements_studentId_idx').on(table.studentId),
		index('achievements_status_idx').on(table.status),
		index('achievements_categoryId_idx').on(table.categoryId),
		index('achievements_tanggalKegiatan_idx').on(table.tanggalKegiatan),
		index('achievements_credentialUrl_idx').on(table.credentialUrl)
	]
);

export const experiences = sqliteTable('experiences', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	studentId: integer('studentId')
		.notNull()
		.references(() => students.id, { onDelete: 'cascade' }),
	tipe: text('tipe', {
		enum: ['organization', 'training', 'seminar', 'other']
	}).notNull(),
	nama: text('nama').notNull(),
	peran: text('peran'),
	institusi: text('institusi'),
	tanggalMulai: text('tanggalMulai').notNull(),
	tanggalSelesai: text('tanggalSelesai'),
	deskripsi: text('deskripsi')
});

export const documents = sqliteTable(
	'documents',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		achievementId: integer('achievementId').references(() => achievements.id, {
			onDelete: 'cascade'
		}),
		experienceId: integer('experienceId').references(() => experiences.id, {
			onDelete: 'cascade'
		}),
		jenis: text('jenis', {
			enum: [
				'certificate',
				'award',
				'statement_letter',
				'event_photo',
				'participation_certificate',
				'other'
			]
		}).notNull(),
		namaAsli: text('namaAsli').notNull(),
		pathTersimpan: text('pathTersimpan').notNull(),
		mime: text('mime').notNull(),
		ukuran: integer('ukuran').notNull(),
		sha256: text('sha256'),
		isPublic: integer('isPublic', { mode: 'boolean' }).notNull().default(false),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('documents_achievementId_idx').on(table.achievementId),
		index('documents_experienceId_idx').on(table.experienceId),
		index('documents_sha256_idx').on(table.sha256),
		check(
			'documents_owner_chk',
			sql`(${table.achievementId} IS NULL) <> (${table.experienceId} IS NULL)`
		)
	]
);

export const passwordResets = sqliteTable(
	'password_resets',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: integer('userId')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		tokenHash: text('tokenHash').notNull().unique(),
		purpose: text('purpose', { enum: ['reset', 'invite'] }).notNull(),
		expiresAt: integer('expiresAt').notNull(),
		usedAt: integer('usedAt'),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('password_resets_tokenHash_idx').on(table.tokenHash),
		index('password_resets_userId_idx').on(table.userId)
	]
);

export const notifications = sqliteTable(
	'notifications',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		userId: integer('userId')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		type: text('type', {
			enum: ['achievement_verified', 'achievement_rejected']
		}).notNull(),
		achievementId: integer('achievementId').references(() => achievements.id, {
			onDelete: 'set null'
		}),
		params: text('params'),
		readAt: integer('readAt', { mode: 'timestamp_ms' }),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('notifications_user_read_idx').on(table.userId, table.readAt)
	]
);

export const bookmarks = sqliteTable(
	'bookmarks',
	{
		userId: integer('userId')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		studentId: integer('studentId')
			.notNull()
			.references(() => students.id, { onDelete: 'cascade' }),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('bookmarks_studentId_idx').on(table.studentId),
		primaryKey({ columns: [table.userId, table.studentId] })
	]
);

export const activityLogs = sqliteTable(
	'activity_logs',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		actorId: integer('actorId').references(() => users.id, {
			onDelete: 'set null'
		}),
		action: text('action', {
			enum: [
				'achievement_submitted',
				'achievement_updated',
				'achievement_story_updated',
				'achievement_deleted',
				'achievement_verified',
				'achievement_rejected',
				'document_added',
				'document_deleted',
				'experience_created',
				'experience_updated',
				'experience_deleted',
				'student_updated',
				'student_deleted',
				'user_created',
				'user_role_changed',
				'user_deactivated',
				'user_activated',
				'password_reset'
			]
		}).notNull(),
		entityType: text('entityType', {
			enum: ['achievement', 'document', 'experience', 'student', 'user']
		}).notNull(),
		entityId: text('entityId').notNull(),
		studentId: integer('studentId').references(() => students.id, {
			onDelete: 'set null'
		}),
		meta: text('meta'),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('activity_entity_idx').on(table.entityType, table.entityId),
		index('activity_student_idx').on(table.studentId),
		index('activity_created_idx').on(table.createdAt)
	]
);
