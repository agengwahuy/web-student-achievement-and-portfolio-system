import { describe, expect, it } from 'vitest';
import { detectDocument, detectPhoto } from './files';

describe('deteksi magic bytes', () => {
	it('mengenali PDF', () => {
		expect(detectDocument(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toEqual({
			mime: 'application/pdf',
			ext: '.pdf'
		});
	});

	it('mengenali PNG', () => {
		expect(
			detectPhoto(
				new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
			)
		).toEqual({ mime: 'image/png', ext: '.png' });
	});

	it('menolak file palsu', () => {
		expect(detectDocument(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]))).toBeNull();
	});
});
