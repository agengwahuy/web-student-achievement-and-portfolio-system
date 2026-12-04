import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	email: text('email').notNull().unique(),
	passwordHash: text('passwordHash').notNull(),
	role: text('role', { enum: ['student', 'admin'] })
		.notNull()
		.default('student'),
	createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
});

export const sessions = sqliteTable('sessions', {
	id: text('id').primaryKey(),
	userId: integer('userId')
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull()
});

export const students = sqliteTable('students', {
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
});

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
		verifiedBy: integer('verifiedBy').references(() => users.id),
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

export const documents = sqliteTable(
	'documents',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		achievementId: integer('achievementId')
			.notNull()
			.references(() => achievements.id, { onDelete: 'cascade' }),
		jenis: text('jenis', {
			enum: ['certificate', 'award', 'statement_letter', 'event_photo', 'other']
		}).notNull(),
		namaAsli: text('namaAsli').notNull(),
		pathTersimpan: text('pathTersimpan').notNull(),
		mime: text('mime').notNull(),
		ukuran: integer('ukuran').notNull(),
		sha256: text('sha256'),
		createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
	},
	(table) => [
		index('documents_achievementId_idx').on(table.achievementId),
		index('documents_sha256_idx').on(table.sha256)
	]
);

export const experiences = sqliteTable('experiences', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	studentId: integer('studentId')
		.notNull()
		.references(() => students.id, { onDelete: 'cascade' }),
	tipe: text('tipe', { enum: ['organization', 'training', 'other'] }).notNull(),
	nama: text('nama').notNull(),
	peran: text('peran'),
	institusi: text('institusi').notNull(),
	tanggalMulai: text('tanggalMulai').notNull(),
	tanggalSelesai: text('tanggalSelesai'),
	deskripsi: text('deskripsi')
});
