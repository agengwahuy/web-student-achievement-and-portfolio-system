import { describe, expect, it } from 'vitest';
import {
	checkCredentialUrl,
	computeFlags,
	isJunkText,
	shiftYears
} from './screening';

describe('isJunkText', () => {
	it.each(['tes', 'asdfgh', 'aaaaaa', '12345', 'lorem ipsum'])(
		'rejects obvious junk: %s',
		(value) => {
			expect(isJunkText(value)).toBe(true);
		}
	);

	it.each(['KSN-K 2024', 'PKM 2024'])('keeps plausible titles: %s', (value) => {
		expect(isJunkText(value)).toBe(false);
	});
});

describe('checkCredentialUrl', () => {
	it('normalizes secure credential links and drops fragments', () => {
		expect(
			checkCredentialUrl('https://Credly.com/verify/123/?x=1#badge')
		).toEqual({
			ok: true,
			normalized: 'https://credly.com/verify/123?x=1',
			host: 'credly.com'
		});
	});

	it.each([
		'http://example.com/credential',
		'https://bit.ly/abc',
		'https://google.com',
		'https://192.168.1.1/certificate',
		'javascript:alert(1)'
	])('rejects unsafe or non-specific URL: %s', (value) => {
		expect(checkCredentialUrl(value).ok).toBe(false);
	});
});

describe('computeFlags', () => {
	it('marks high-level achievements with untrusted links and old dates', () => {
		expect(
			computeFlags(
				{
					host: 'example.org',
					level: 'national',
					eventDate: '2019-01-01'
				},
				'2026-01-01'
			)
		).toEqual(['untrusted_domain', 'high_level_untrusted', 'old_event']);
	});

	it('does not flag trusted current achievements', () => {
		expect(
			computeFlags(
				{
					host: 'issuer.ac.id',
					level: 'international',
					eventDate: '2025-01-01'
				},
				'2026-01-01'
			)
		).toEqual([]);
	});

	it('shifts year boundaries without changing date suffixes', () => {
		expect(shiftYears('2026-06-15', -5)).toBe('2021-06-15');
	});
});
