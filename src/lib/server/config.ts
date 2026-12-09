export const config = {
	origin: process.env.ORIGIN ?? 'http://localhost:5173',
	mail: {
		transport: (process.env.MAIL_TRANSPORT ?? 'console') as 'console' | 'smtp',
		host: process.env.SMTP_HOST ?? '',
		port: Number(process.env.SMTP_PORT ?? 587),
		user: process.env.SMTP_USER ?? '',
		pass: process.env.SMTP_PASS ?? '',
		from: process.env.MAIL_FROM ?? 'no-reply@localhost'
	}
};

if (
	config.mail.transport === 'smtp' &&
	(!config.mail.host || !config.mail.from)
) {
	throw new Error('Konfigurasi SMTP belum lengkap');
}
