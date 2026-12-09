import { describe, expect, it } from 'vitest';
import { detectLang, translate } from './index';

describe('interface translations', () => {
	it('renders dashboard labels in the selected language', () => {
		expect(translate('id', 'dashboard.heading')).toBe('Ringkasan akun');
		expect(translate('en', 'dashboard.heading')).toBe('Account overview');
	});

	it('interpolates values in both dictionaries', () => {
		expect(translate('id', 'achievements.total', { count: 3 })).toBe('Total: 3 hasil');
		expect(translate('en', 'achievements.total', { count: 3 })).toBe('Total: 3 results');
	});

	it('prefers the saved language over the browser preference', () => {
		expect(detectLang('en', 'id-ID')).toBe('en');
		expect(detectLang(undefined, 'en-US')).toBe('en');
		expect(detectLang(undefined, 'id-ID')).toBe('id');
	});
});
