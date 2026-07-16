import {
	SpantypesPostableSpanMapperTestDTO,
	SpantypesPostableSpanMapperTestGroupDTO,
	SpantypesSpanMapperTestSpanDTO,
} from 'api/generated/services/sigNoz.schemas';

import { DraftGroup } from './types';
import {
	buildPostableGroup,
	buildPostableMapper,
	groupDraftFromNode,
	mapperDraftFromNode,
} from './utils';

// A group's mappers must be sent in full when the group is new (the backend has
// no saved group of that name to backfill from) or when its mapper set has
// diverged from the saved baseline. Otherwise we omit them and let the backend
// load the saved mappers by group name — which also covers groups whose rows
// were never expanded (their draft carries no mappers yet).
function shouldSendMappers(
	snap: DraftGroup | undefined,
	group: DraftGroup,
): boolean {
	if (!snap) {
		return true;
	}
	return JSON.stringify(snap.mappers) !== JSON.stringify(group.mappers);
}

// Builds the `groups` portion of the test request from the working draft,
// sending each group's name/enabled/condition from the current draft and its
// `mappers` only when they changed (null otherwise → backend backfills).
export function buildTestGroups(
	snapshot: DraftGroup[],
	draft: DraftGroup[],
): SpantypesPostableSpanMapperTestGroupDTO[] {
	const snapById = new Map(
		snapshot
			.filter((group) => group.serverId)
			.map((group) => [group.serverId as string, group]),
	);

	return draft.map((group) => {
		const base = buildPostableGroup(groupDraftFromNode(group));
		const snap = group.serverId ? snapById.get(group.serverId) : undefined;
		return {
			...base,
			mappers: shouldSendMappers(snap, group)
				? group.mappers.map((mapper) =>
						buildPostableMapper(mapperDraftFromNode(mapper)),
					)
				: null,
		};
	});
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSpanEnvelope(parsed: Record<string, unknown>): boolean {
	const keys = Object.keys(parsed);
	return (
		keys.length > 0 &&
		keys.every((key) => key === 'attributes' || key === 'resource') &&
		(isPlainObject(parsed.attributes) || isPlainObject(parsed.resource))
	);
}

export function parseSpanInput(input: string): SpantypesSpanMapperTestSpanDTO {
	const trimmed = input.trim();
	if (!trimmed) {
		throw new Error('Paste a JSON span object to run the test.');
	}

	let parsed: unknown;
	try {
		parsed = JSON.parse(trimmed);
	} catch {
		throw new Error(
			'Invalid JSON — check for trailing commas or missing quotes.',
		);
	}

	if (!isPlainObject(parsed)) {
		throw new Error('Span must be a JSON object of attribute key-value pairs.');
	}

	if (isSpanEnvelope(parsed)) {
		return {
			attributes: isPlainObject(parsed.attributes) ? parsed.attributes : {},
			resource: isPlainObject(parsed.resource) ? parsed.resource : {},
		};
	}

	return { attributes: parsed, resource: {} };
}

export function buildTestRequest(
	snapshot: DraftGroup[],
	draft: DraftGroup[],
	input: string,
): SpantypesPostableSpanMapperTestDTO {
	return {
		groups: buildTestGroups(snapshot, draft),
		spans: [parseSpanInput(input)],
	};
}

export type AttrChangeStatus = 'added' | 'changed' | 'unchanged' | 'removed';

export interface AttrDiffEntry {
	key: string;
	value: unknown;
	status: AttrChangeStatus;
}

function valuesEqual(a: unknown, b: unknown): boolean {
	return JSON.stringify(a) === JSON.stringify(b);
}

// Renders a diff value for display: strings as-is, everything else JSON-encoded.
export function formatAttributeValue(value: unknown): string {
	if (typeof value === 'string') {
		return value;
	}
	return JSON.stringify(value);
}

export function diffAttributeMaps(
	inputAttributes: Record<string, unknown>,
	resultAttributes: Record<string, unknown>,
): AttrDiffEntry[] {
	const added: AttrDiffEntry[] = [];
	const changed: AttrDiffEntry[] = [];
	const unchanged: AttrDiffEntry[] = [];
	const removed: AttrDiffEntry[] = [];

	Object.entries(resultAttributes).forEach(([key, value]) => {
		if (!(key in inputAttributes)) {
			added.push({ key, value, status: 'added' });
		} else if (!valuesEqual(inputAttributes[key], value)) {
			changed.push({ key, value, status: 'changed' });
		} else {
			unchanged.push({ key, value, status: 'unchanged' });
		}
	});

	Object.entries(inputAttributes).forEach(([key, value]) => {
		if (!(key in resultAttributes)) {
			removed.push({ key, value, status: 'removed' });
		}
	});

	return [...added, ...changed, ...unchanged, ...removed];
}
