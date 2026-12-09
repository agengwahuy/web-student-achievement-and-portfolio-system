import { z } from 'zod';
import { EXPERIENCE_TYPES, LEVELS } from './constants';

export const registerSchema = z.object({
	nama: z.string().trim().min(2).max(150),
	nim: z
		.string()
		.trim()
		.regex(/^\d{8,15}$/),
	programStudi: z.string().trim().min(2).max(150),
	fakultas: z.string().trim().min(2).max(150),
	email: z.string().trim().toLowerCase().pipe(z.email()),
	password: z.string().min(8)
});

export const loginSchema = z.object({
	email: z.string().trim().toLowerCase().pipe(z.email()),
	password: z.string().min(1)
});

export const achievementSchema = z.object({
	namaKegiatan: z.string().trim().min(5).max(150),
	tingkat: z.enum(LEVELS),
	penyelenggara: z.string().trim().min(3).max(150),
	tanggalKegiatan: z.iso.date(),
	categoryId: z.coerce.number().int().positive(),
	peringkat: z.string().trim().min(2).max(50),
	deskripsi: z.string().trim().max(2000).optional()
});

export const achievementSubmissionSchema = achievementSchema.extend({
	credentialUrl: z.string().trim().min(1).max(500),
	credentialId: z.string().trim().max(100).optional(),
	declaration: z.literal('on')
});

export const achievementStorySchema = z.object({
	deskripsi: z.string().trim().max(2000)
});

export const profileSchema = z.object({
	nama: z.string().trim().min(2).max(150),
	programStudi: z.string().trim().min(2).max(150),
	fakultas: z.string().trim().min(2).max(150),
	email: z.string().trim().toLowerCase().pipe(z.email()),
	noHp: z.string().trim().max(30),
	angkatan: z.string().trim().max(20),
	headline: z.string().trim().max(120),
	bio: z.string().trim().max(2000),
	linkedinUrl: z.union([
		z.literal(''),
		z.string().trim().startsWith('https://')
	]),
	isPublic: z.enum(['true', 'false']).optional()
});

export const experienceSchema = z.object({
	tipe: z.enum(EXPERIENCE_TYPES),
	nama: z.string().trim().min(2).max(150),
	peran: z.string().trim().max(150).optional(),
	institusi: z.string().trim().max(150).optional(),
	tanggalMulai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	tanggalSelesai: z.union([
		z.literal(''),
		z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
	])
});
