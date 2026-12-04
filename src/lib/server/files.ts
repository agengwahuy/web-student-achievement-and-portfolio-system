import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';

export type PhotoDetection = {
	mime: 'image/jpeg' | 'image/png' | 'image/webp';
	ext: '.jpg' | '.png' | '.webp';
};
export type DocumentDetection = {
	mime: 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp';
	ext: '.pdf' | '.jpg' | '.png' | '.webp';
};
export type PreparedDocument = {
	buffer: Buffer;
	detection: DocumentDetection;
	sha256: string;
	size: number;
	originalName: string;
};

export function detectPhoto(bytes: Uint8Array): PhotoDetection | null {
	if (
		bytes.length >= 3 &&
		bytes[0] === 0xff &&
		bytes[1] === 0xd8 &&
		bytes[2] === 0xff
	) {
		return { mime: 'image/jpeg', ext: '.jpg' };
	}
	if (
		bytes.length >= 8 &&
		bytes[0] === 0x89 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x4e &&
		bytes[3] === 0x47 &&
		bytes[4] === 0x0d &&
		bytes[5] === 0x0a &&
		bytes[6] === 0x1a &&
		bytes[7] === 0x0a
	) {
		return { mime: 'image/png', ext: '.png' };
	}
	const header = Buffer.from(bytes.slice(0, 12)).toString('ascii');
	if (header.slice(0, 4) === 'RIFF' && header.slice(8, 12) === 'WEBP') {
		return { mime: 'image/webp', ext: '.webp' };
	}
	return null;
}

export function detectDocument(bytes: Uint8Array): DocumentDetection | null {
	if (
		bytes.length >= 4 &&
		bytes[0] === 0x25 &&
		bytes[1] === 0x50 &&
		bytes[2] === 0x44 &&
		bytes[3] === 0x46
	) {
		return { mime: 'application/pdf', ext: '.pdf' };
	}
	const photo = detectPhoto(bytes);
	if (photo?.mime === 'image/jpeg') return { mime: 'image/jpeg', ext: '.jpg' };
	if (photo?.mime === 'image/png') return { mime: 'image/png', ext: '.png' };
	if (photo?.mime === 'image/webp') return { mime: 'image/webp', ext: '.webp' };
	return null;
}

export function uploadRoot() {
	return resolve(process.env.UPLOAD_DIR ?? './uploads');
}

export async function savePhoto(file: File) {
	if (file.size === 0 || file.size > 2 * 1024 * 1024) return null;
	const bytes = new Uint8Array(await file.arrayBuffer());
	const detection = detectPhoto(bytes);
	if (!detection) return null;
	const directory = resolve(uploadRoot(), 'photos');
	await mkdir(directory, { recursive: true });
	const path = resolve(directory, `${randomUUID()}${detection.ext}`);
	await writeFile(path, bytes);
	return { path, mime: detection.mime };
}

export async function saveDocument(file: File) {
	const prepared = await inspectDocument(file);
	return prepared ? storeDocument(prepared) : null;
}

export async function inspectDocument(
	file: File
): Promise<PreparedDocument | null> {
	if (file.size === 0 || file.size > 5 * 1024 * 1024) return null;
	const buffer = Buffer.from(await file.arrayBuffer());
	const detection = detectDocument(buffer);
	if (!detection) return null;
	return {
		buffer,
		detection,
		sha256: createHash('sha256').update(buffer).digest('hex'),
		size: file.size,
		originalName: file.name
	};
}

export async function storeDocument(prepared: PreparedDocument) {
	const directory = resolve(uploadRoot(), 'documents');
	await mkdir(directory, { recursive: true });
	const path = resolve(directory, `${randomUUID()}${prepared.detection.ext}`);
	await writeFile(path, prepared.buffer);
	return {
		path,
		mime: prepared.detection.mime,
		size: prepared.size,
		originalName: prepared.originalName,
		sha256: prepared.sha256
	};
}

export async function deleteLocalFile(path: string | null) {
	if (!path) return;
	try {
		await unlink(path);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
	}
}

export function streamLocalFile(path: string): ReadableStream {
	return Readable.toWeb(createReadStream(path)) as ReadableStream;
}
