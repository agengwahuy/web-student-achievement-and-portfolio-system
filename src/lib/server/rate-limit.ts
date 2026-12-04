type RateLimitOptions = { max: number; windowMs: number };
type Hit = { count: number; expiresAt: number };

export function createRateLimiter({ max, windowMs }: RateLimitOptions) {
	const hits = new Map<string, Hit>();

	return {
		hit(key: string) {
			const now = Date.now();
			const current = hits.get(key);
			if (!current || current.expiresAt <= now) {
				hits.set(key, { count: 1, expiresAt: now + windowMs });
				return true;
			}
			if (current.count >= max) return false;
			current.count += 1;
			return true;
		},
		reset(key: string) {
			hits.delete(key);
		}
	};
}
