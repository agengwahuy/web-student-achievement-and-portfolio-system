import nodemailer from 'nodemailer';
import { config } from './config';

const transporter =
	config.mail.transport === 'smtp'
		? nodemailer.createTransport({
				host: config.mail.host,
				port: config.mail.port,
				secure: config.mail.port === 465,
				auth: { user: config.mail.user, pass: config.mail.pass }
			})
		: null;

export async function sendMail(message: {
	to: string;
	subject: string;
	text: string;
}) {
	if (!transporter) {
		console.info(
			`[mail:console] to=${message.to}\n${message.subject}\n${message.text}`
		);
		return;
	}
	await transporter.sendMail({ from: config.mail.from, ...message });
}
