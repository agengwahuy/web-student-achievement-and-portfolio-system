import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRateLimiter } from './rate-limit';

afterEach(() => {
	vi.useRealTimers();
});

describe('createRateLimiter', () => {
	it('blocks after the configured count and opens again after the window', () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
		const limiter = createRateLimiter({ max: 2, windowMs: 1000 });

		expect(limiter.hit('student-1')).toBe(true);
		expect(limiter.hit('student-1')).toBe(true);
		expect(limiter.hit('student-1')).toBe(false);

		vi.advanceTimersByTime(1001);
		expect(limiter.hit('student-1')).toBe(true);
	});

	it('keeps rate limits isolated by key and supports resetting', () => {
		const limiter = createRateLimiter({ max: 1, windowMs: 1000 });

		expect(limiter.hit('student-1')).toBe(true);
		expect(limiter.hit('student-1')).toBe(false);
		expect(limiter.hit('student-2')).toBe(true);
		limiter.reset('student-1');
		expect(limiter.hit('student-1')).toBe(true);
	});
});
