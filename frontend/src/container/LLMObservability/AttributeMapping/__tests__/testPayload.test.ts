import { diffAttributeMaps, parseSpanInput } from '../testPayload';

describe('parseSpanInput', () => {
	it('treats a bare object as the attribute map with empty resource', () => {
		const span = parseSpanInput('{ "gen_ai.request.model": "gpt-4" }');
		expect(span).toStrictEqual({
			attributes: { 'gen_ai.request.model': 'gpt-4' },
			resource: {},
		});
	});

	it('splits the { attributes, resource } envelope into both maps', () => {
		const span = parseSpanInput(
			JSON.stringify({
				attributes: { 'gen_ai.request.model': 'gpt-4' },
				resource: { 'service.name': 'llm-gateway' },
			}),
		);
		expect(span).toStrictEqual({
			attributes: { 'gen_ai.request.model': 'gpt-4' },
			resource: { 'service.name': 'llm-gateway' },
		});
	});

	it('accepts an envelope carrying only a resource map', () => {
		const span = parseSpanInput(
			JSON.stringify({ resource: { 'service.name': 'llm-gateway' } }),
		);
		expect(span).toStrictEqual({
			attributes: {},
			resource: { 'service.name': 'llm-gateway' },
		});
	});

	it('does not mistake a bare span with extra keys for an envelope', () => {
		// "attributes" here is a real attribute value alongside other keys, so the
		// whole object must be treated as the attribute map.
		const span = parseSpanInput(
			JSON.stringify({ attributes: { nested: true }, 'http.method': 'GET' }),
		);
		expect(span).toStrictEqual({
			attributes: { attributes: { nested: true }, 'http.method': 'GET' },
			resource: {},
		});
	});

	it('throws on empty input', () => {
		expect(() => parseSpanInput('   ')).toThrow(/Paste a JSON span object/);
	});

	it('throws on invalid JSON', () => {
		expect(() => parseSpanInput('{ bad json }')).toThrow(/Invalid JSON/);
	});

	it('throws on non-object JSON', () => {
		expect(() => parseSpanInput('[1, 2, 3]')).toThrow(/must be a JSON object/);
	});
});

describe('diffAttributeMaps', () => {
	it('classifies populated, remapped, unchanged and moved-out keys', () => {
		const input = { source: 'v', kept: 1, remapped: 'old' };
		const output = { target: 'v', kept: 1, remapped: 'new' };
		const entries = diffAttributeMaps(input, output);

		const byKey = Object.fromEntries(
			entries.map((entry) => [entry.key, entry.status]),
		);
		expect(byKey).toStrictEqual({
			target: 'added',
			remapped: 'changed',
			kept: 'unchanged',
			source: 'removed',
		});
		// Added keys sort first as the primary signal.
		expect(entries[0].key).toBe('target');
	});
});
