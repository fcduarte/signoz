import type { Layout } from 'react-grid-layout';
// react-grid-layout has no top-level export for these; the built utils are the
// same functions GridLayout uses internally to lay items out on render.
import { compact, correctBounds } from 'react-grid-layout/build/utils';
import type {
	DashboardGridItemDTO,
	DashboardtypesDashboardSpecDTO,
	DashboardtypesLayoutDTO,
} from 'api/generated/services/sigNoz.schemas';

/** Columns in the section grid — mirrors `cols` on SectionGrid's GridLayout. */
const GRID_COLS = 12;

/**
 * Compact one Grid section's items exactly as SectionGrid's react-grid-layout
 * does on render (12 cols, vertical compaction): pull items up to remove gaps
 * and clamp them within bounds. Item→panel refs and sizes are preserved; only
 * x/y are normalized. Keyed by array index so a reorder from `compact` maps back
 * cleanly.
 */
function compactItems(items: DashboardGridItemDTO[]): DashboardGridItemDTO[] {
	if (items.length === 0) {
		return items;
	}
	const layout: Layout[] = items.map((item, index) => ({
		i: String(index),
		x: item.x ?? 0,
		y: item.y ?? 0,
		w: item.width ?? 0,
		h: item.height ?? 0,
	}));
	const compacted = compact(
		correctBounds(layout, { cols: GRID_COLS }),
		'vertical',
		GRID_COLS,
	);
	const byIndex = new Map(compacted.map((entry) => [entry.i, entry]));
	return items.map((item, index) => {
		const entry = byIndex.get(String(index));
		return entry ? { ...item, x: entry.x, y: entry.y } : item;
	});
}

/**
 * Normalize every Grid section's layout so the stored coordinates match what the
 * grid renders. The JSON editor lets a user set arbitrary `x`/`y` (e.g. a lone
 * panel at `y: 10`); react-grid-layout would still render it compacted at the
 * top, leaving stored and rendered state out of sync. Compacting on save keeps
 * them in agreement. Non-Grid layouts and empty sections pass through untouched.
 */
export function normalizeSpecLayouts(
	spec: DashboardtypesDashboardSpecDTO,
): DashboardtypesDashboardSpecDTO {
	if (!spec.layouts || spec.layouts.length === 0) {
		return spec;
	}
	const layouts: DashboardtypesLayoutDTO[] = spec.layouts.map((layout) => {
		if (layout.kind !== 'Grid' || !layout.spec.items) {
			return layout;
		}
		return {
			...layout,
			spec: { ...layout.spec, items: compactItems(layout.spec.items) },
		};
	});
	return { ...spec, layouts };
}
