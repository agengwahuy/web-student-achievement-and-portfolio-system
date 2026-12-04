import { describe, expect, it } from 'vitest';
import { registerSchema } from './validators';

describe('registerSchema', () => {
	it('menolak NIM selain 8 sampai 15 digit', () => {
		expect(
			registerSchema.safeParse({
				nama: 'Ayu Lestari',
				nim: '123',
				programStudi: 'Teknik Informatika',
				fakultas: 'Teknik',
				email: 'ayu@example.com',
				password: 'Rahasia123'
			}).success
		).toBe(false);
	});

	it('menormalkan email dan menerima data valid', () => {
		const result = registerSchema.safeParse({
			nama: 'Ayu Lestari',
			nim: '240101234',
			programStudi: 'Teknik Informatika',
			fakultas: 'Teknik',
			email: '  AYU@example.com ',
			password: 'Rahasia123'
		});
		expect(result.success).toBe(true);
		if (result.success) expect(result.data.email).toBe('ayu@example.com');
	});
});
