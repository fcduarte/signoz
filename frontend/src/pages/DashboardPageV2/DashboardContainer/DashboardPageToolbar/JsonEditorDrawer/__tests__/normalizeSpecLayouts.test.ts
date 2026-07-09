import type {
	DashboardtypesDashboardSpecDTO,
	DashboardtypesLayoutDTO,
} from 'api/generated/services/sigNoz.schemas';

import { normalizeSpecLayouts } from '../normalizeSpecLayouts';

const gridLayout = (
	items: DashboardtypesLayoutDTO['spec']['items'],
): DashboardtypesLayoutDTO => ({
	kind: 'Grid' as DashboardtypesLayoutDTO['kind'],
	spec: { display: { title: 'S' }, items },
});

// Only `layouts` matters here; the rest of the spec is irrelevant to compaction.
const makeSpec = (
	layouts: DashboardtypesLayoutDTO[],
): DashboardtypesDashboardSpecDTO =>
	({ layouts }) as DashboardtypesDashboardSpecDTO;

const ref = (id: string): { $ref: string } => ({
	$ref: `#/spec/panels/${id}`,
});

describe('normalizeSpecLayouts', () => {
	it('pulls a lone panel with a non-zero y up to the top', () => {
		const spec = makeSpec([
			gridLayout([{ x: 0, y: 10, width: 6, height: 6, content: ref('a') }]),
		]);
		const out = normalizeSpecLayouts(spec);
		expect(out.layouts?.[0].spec.items?.[0]).toMatchObject({ x: 0, y: 0 });
	});

	it('collapses a vertical gap between stacked panels', () => {
		const spec = makeSpec([
			gridLayout([
				{ x: 0, y: 0, width: 6, height: 6, content: ref('a') },
				{ x: 0, y: 20, width: 6, height: 6, content: ref('b') },
			]),
		]);
		const items = normalizeSpecLayouts(spec).layouts?.[0].spec.items ?? [];
		expect(items[0]).toMatchObject({ y: 0 });
		expect(items[1]).toMatchObject({ y: 6 });
	});

	it('preserves side-by-side panels and their panel refs', () => {
		const spec = makeSpec([
			gridLayout([
				{ x: 0, y: 5, width: 6, height: 6, content: ref('a') },
				{ x: 6, y: 5, width: 6, height: 6, content: ref('b') },
			]),
		]);
		const items = normalizeSpecLayouts(spec).layouts?.[0].spec.items ?? [];
		expect(items[0]).toMatchObject({ x: 0, y: 0, content: ref('a') });
		expect(items[1]).toMatchObject({ x: 6, y: 0, content: ref('b') });
	});

	it('leaves empty sections and specs without layouts untouched', () => {
		expect(
			normalizeSpecLayouts({} as DashboardtypesDashboardSpecDTO).layouts,
		).toBeUndefined();
		const empty = makeSpec([gridLayout([])]);
		expect(normalizeSpecLayouts(empty).layouts?.[0].spec.items).toStrictEqual([]);
	});
});
