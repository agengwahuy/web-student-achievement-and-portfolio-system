export const ROLES = ['student', 'verifier', 'admin'] as const;
export const LEVELS = [
	'campus',
	'city',
	'province',
	'national',
	'international'
] as const;
export const STATUSES = ['pending', 'verified', 'rejected'] as const;
export const DOCUMENT_KINDS = [
	'certificate',
	'award',
	'statement_letter',
	'event_photo',
	'participation_certificate',
	'other'
] as const;
export const EXPERIENCE_TYPES = [
	'organization',
	'training',
	'seminar',
	'other'
] as const;
export const NOTIFICATION_TYPES = [
	'achievement_verified',
	'achievement_rejected'
] as const;
export const ACTIVITY_ACTIONS = [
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
] as const;
export const ENTITY_TYPES = [
	'achievement',
	'document',
	'experience',
	'student',
	'user'
] as const;
export const FLAGS = [
	'untrusted_domain',
	'high_level_untrusted',
	'old_event'
] as const;
export const REJECTION_REASONS = [
	'unreadable_certificate',
	'name_mismatch',
	'credential_unverifiable',
	'data_mismatch',
	'other'
] as const;

export type Role = (typeof ROLES)[number];
export type Level = (typeof LEVELS)[number];
export type Status = (typeof STATUSES)[number];
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];
export type EntityType = (typeof ENTITY_TYPES)[number];
export type Flag = (typeof FLAGS)[number];
export type RejectionReason = (typeof REJECTION_REASONS)[number];

export const LABELS = {
	level: {
		campus: 'Kampus',
		city: 'Kota/Kabupaten',
		province: 'Provinsi',
		national: 'Nasional',
		international: 'International'
	},
	status: {
		pending: 'Menunggu verifikasi',
		verified: 'Terverifikasi',
		rejected: 'Ditolak'
	},
	documentKind: {
		certificate: 'Sertifikat',
		award: 'Piagam',
		statement_letter: 'Surat keterangan',
		event_photo: 'Foto kegiatan',
		other: 'Lainnya'
	},
	flag: {
		untrusted_domain: 'Domain belum tepercaya',
		high_level_untrusted: 'Tingkat tinggi dengan domain belum tepercaya',
		old_event: 'Kegiatan lebih dari 5 tahun lalu'
	},
	rejectionReason: {
		unreadable_certificate: 'Sertifikat tidak terbaca',
		name_mismatch: 'Nama tidak sesuai',
		credential_unverifiable: 'Kredensial tidak dapat diverifikasi',
		data_mismatch: 'Data tidak sesuai bukti',
		other: 'Lainnya'
	}
} as const;
