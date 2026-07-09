// react-grid-layout ships these layout helpers without type declarations. They
// are the same functions GridLayout uses internally, so the V2 dashboard reuses
// them to compact a section's items exactly the way they render.
declare module 'react-grid-layout/build/utils' {
	import type { Layout } from 'react-grid-layout';

	export type CompactType = 'horizontal' | 'vertical' | null;

	export function compact(
		layout: Layout[],
		compactType: CompactType,
		cols: number,
		allowOverlap?: boolean,
	): Layout[];

	export function correctBounds(
		layout: Layout[],
		bounds: { cols: number },
	): Layout[];
}
