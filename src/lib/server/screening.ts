import { FLAGS, type Flag, type Level } from '../constants';

const JUNK_VALUES = new Set([
	'test',
	'tes',
	'testing',
	'coba',
	'asal',
	'asdf',
	'abc',
	'aaa',
	'xxx',
	'apa aja',
	'apa saja',
	'gak ada',
	'tidak ada',
	'tdk ada',
	'n/a',
	'na',
	'null',
	'undefined'
]);
const URL_SHORTENERS = new Set([
	'bit.ly',
	'tinyurl.com',
	't.co',
	's.id',
	'cutt.ly',
	'goo.gl',
	'is.gd',
	'rebrand.ly',
	'shorturl.at'
]);
const TRUSTED_HOSTS = [
	'ac.id',
	'go.id',
	'sch.id',
	'credly.com',
	'linkedin.com',
	'coursera.org',
	'dicoding.com',
	'drive.google.com',
	'docs.google.com'
];
const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export const normalizeText = (value: string) =>
	value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
export const todayJakarta = () =>
	new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
export const shiftYears = (isoDate: string, years: number) =>
	`${Number(isoDate.slice(0, 4)) + years}${isoDate.slice(4)}`;

function isFlag(value: unknown): value is Flag {
	return FLAGS.some((flag) => flag === value);
}

export function parseFlags(value: string): Flag[] {
	const parsed: unknown = JSON.parse(value);
	if (!Array.isArray(parsed) || !parsed.every(isFlag)) {
		throw new Error('Data flag prestasi tidak valid.');
	}
	return parsed;
}

function hasKeyboardRun(letters: string) {
	return KEYBOARD_ROWS.some((row) => {
		for (let i = 0; i + 5 <= row.length; i++) {
			const run = row.slice(i, i + 5);
			if (
				letters.includes(run) ||
				letters.includes([...run].reverse().join(''))
			)
				return true;
		}
		return false;
	});
}

export function isJunkText(value: string) {
	const text = normalizeText(value);
	const compact = text.replace(/\s/g, '');
	const letters = compact.replace(/[^\p{L}]/gu, '');
	if (JUNK_VALUES.has(text) || text.includes('lorem ipsum')) return true;
	if (new Set(letters).size < 3) return true;
	if (letters.length / compact.length < 0.3) return true;
	if (/(.)\1{3,}/u.test(compact)) return true;
	if (/(.{2,3})\1{2,}/u.test(compact)) return true;
	return hasKeyboardRun(text.replace(/[^a-z]/g, ''));
}

export type UrlCheck =
	| { ok: true; normalized: string; host: string }
	| { ok: false; reason: string };

export function checkCredentialUrl(raw: string): UrlCheck {
	let url: URL;
	try {
		url = new URL(raw.trim());
	} catch {
		return {
			ok: false,
			reason: 'Format tautan tidak valid. Awali dengan https://'
		};
	}
	const host = url.hostname.toLowerCase();
	if (url.protocol !== 'https:')
		return { ok: false, reason: 'Tautan harus diawali https://' };
	if (url.username || url.password)
		return {
			ok: false,
			reason: 'Tautan tidak boleh memuat username/password.'
		};
	if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) || /^\d+(\.\d+){3}$/.test(host))
		return {
			ok: false,
			reason:
				'Gunakan tautan dengan nama domain, bukan alamat IP atau localhost.'
		};
	if (URL_SHORTENERS.has(host))
		return {
			ok: false,
			reason: 'Tautan pemendek URL tidak diterima. Gunakan tautan asli.'
		};
	if (url.pathname === '/' && !url.search)
		return {
			ok: false,
			reason:
				'Tautan harus mengarah ke halaman kredensial, bukan beranda situs.'
		};
	const normalized = `https://${host}${url.pathname.replace(/\/+$/, '')}${url.search}`;
	return { ok: true, normalized, host };
}

export const isTrustedHost = (host: string) =>
	TRUSTED_HOSTS.some(
		(trusted) => host === trusted || host.endsWith(`.${trusted}`)
	);

export function computeFlags(
	input: { host: string; level: Level; eventDate: string },
	today: string
): Flag[] {
	const flags: Flag[] = [];
	const trusted = isTrustedHost(input.host);
	if (!trusted) flags.push('untrusted_domain');
	if (
		!trusted &&
		(input.level === 'national' || input.level === 'international')
	) {
		flags.push('high_level_untrusted');
	}
	if (input.eventDate < shiftYears(today, -5)) flags.push('old_event');
	return flags;
}
