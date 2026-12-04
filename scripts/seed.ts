import Database from 'better-sqlite3';
import { hash } from '@node-rs/argon2';

const databaseUrl = process.env.DATABASE_URL ?? 'local.db';
const sqlite = new Database(databaseUrl);
sqlite.pragma('foreign_keys = ON');

const categories = [
	['academic', 'Akademik'],
	['non_academic', 'Non Akademik'],
	['research', 'Penelitian'],
	['organization', 'Organisasi'],
	['competition', 'Kompetisi'],
	['community_service', 'Pengabdian Masyarakat']
] as const;

const seedTransaction = sqlite.transaction(() => {
	const categoryMappings = [
		['akademik', 'academic', 'Akademik'],
		['nonakademik', 'non_academic', 'Non Akademik'],
		['penelitian', 'research', 'Penelitian'],
		['organisasi', 'organization', 'Organisasi'],
		['kompetisi', 'competition', 'Kompetisi'],
		['pengabdian_masyarakat', 'community_service', 'Pengabdian Masyarakat']
	] as const;
	for (const [oldCode, newCode, name] of categoryMappings) {
		sqlite
			.prepare('UPDATE categories SET kode = ?, nama = ? WHERE kode = ?')
			.run(newCode, name, oldCode);
	}
	for (const [kode, nama] of categories) {
		sqlite
			.prepare(
				'INSERT INTO categories (kode, nama) VALUES (?, ?) ON CONFLICT(kode) DO NOTHING'
			)
			.run(kode, nama);
	}
	sqlite
		.prepare("UPDATE users SET role = 'student' WHERE role = 'mahasiswa'")
		.run();
});
seedTransaction();

const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@kampus.ac.id')
	.trim()
	.toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD ?? 'GantiPasswordIni123';
const existingAdmin = sqlite
	.prepare('SELECT id FROM users WHERE email = ?')
	.get(adminEmail);
if (!existingAdmin) {
	const passwordHash = await hash(adminPassword);
	sqlite
		.prepare(
			'INSERT INTO users (email, passwordHash, role, createdAt) VALUES (?, ?, ?, ?)'
		)
		.run(adminEmail, passwordHash, 'admin', Date.now());
}

sqlite.close();
console.log(`Seed selesai: 6 kategori dan akun admin ${adminEmail}`);
