export const ROLES = ['student', 'admin'] as const;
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
	'other'
] as const;
export const EXPERIENCE_TYPES = ['organization', 'training', 'other'] as const;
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
