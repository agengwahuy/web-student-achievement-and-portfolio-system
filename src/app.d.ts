// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Locals {
			user: typeof import('$lib/server/db/schema').users.$inferSelect | null;
			student:
				typeof import('$lib/server/db/schema').students.$inferSelect | null;
			lang: import('$lib/i18n').Lang;
		}
	}
}

export {};
