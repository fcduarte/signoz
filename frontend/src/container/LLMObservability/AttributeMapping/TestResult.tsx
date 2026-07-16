import { Badge } from '@signozhq/ui/badge';
import { SpantypesSpanMapperTestSpanDTO } from 'api/generated/services/sigNoz.schemas';
import { useMemo } from 'react';

import {
	AttrChangeStatus,
	AttrDiffEntry,
	diffAttributeMaps,
	formatAttributeValue,
} from './testPayload';
import styles from './TestTab.module.scss';

interface TestResultProps {
	index: number;
	span: SpantypesSpanMapperTestSpanDTO;
	inputAttributes: Record<string, unknown>;
	inputResource: Record<string, unknown>;
}

const STATUS_BADGE: Partial<
	Record<
		AttrChangeStatus,
		{ color: 'success' | 'robin' | 'sienna'; label: string }
	>
> = {
	added: { color: 'success', label: 'populated' },
	changed: { color: 'robin', label: 'remapped' },
	removed: { color: 'sienna', label: 'moved out' },
};

// Only added/removed rows carry a background treatment; the rest render plain.
// Kept as an explicit map so we never do dynamic `styles[...]` access.
const ROW_CLASS: Partial<Record<AttrChangeStatus, string>> = {
	added: styles.added,
	removed: styles.removed,
};

interface ResultSection {
	key: string;
	title: string;
	entries: AttrDiffEntry[];
}

// Renders one transformed span's attribute and resource maps as key/value
// lists, highlighting which targets the mappers populated and which source
// keys a move consumed. The resource section only shows when there's resource
// data on either side, so attribute-only tests stay uncluttered.
function TestResult({
	index,
	span,
	inputAttributes,
	inputResource,
}: TestResultProps): JSX.Element {
	const attributeEntries = useMemo(
		() => diffAttributeMaps(inputAttributes, span.attributes ?? {}),
		[inputAttributes, span.attributes],
	);
	const resourceEntries = useMemo(
		() => diffAttributeMaps(inputResource, span.resource ?? {}),
		[inputResource, span.resource],
	);

	const sections: ResultSection[] = [
		{
			key: 'attributes',
			title: 'Resulting attributes',
			entries: attributeEntries,
		},
	];
	if (resourceEntries.length > 0) {
		sections.push({
			key: 'resource',
			title: 'Resulting resource',
			entries: resourceEntries,
		});
	}

	return (
		<div className={styles.resultCard} data-testid={`test-result-${index}`}>
			{sections.map((section) => (
				<div
					key={section.key}
					className={styles.resultSection}
					data-testid={`test-result-${index}-${section.key}`}
				>
					<div className={styles.resultTitle}>{section.title}</div>

					{section.entries.length === 0 ? (
						<div className={styles.resultEmpty}>No keys in this map.</div>
					) : (
						<div className={styles.attrRows}>
							{section.entries.map((entry) => {
								const badge = STATUS_BADGE[entry.status];
								return (
									<div
										key={entry.key}
										className={`${styles.attrRow} ${ROW_CLASS[entry.status] ?? ''}`}
									>
										<span className={styles.attrKey} title={entry.key}>
											{entry.key}
										</span>
										<span
											className={styles.attrValue}
											title={formatAttributeValue(entry.value)}
										>
											{formatAttributeValue(entry.value)}
										</span>
										{badge ? (
											<Badge color={badge.color} variant="outline">
												{badge.label}
											</Badge>
										) : (
											<span />
										)}
									</div>
								);
							})}
						</div>
					)}
				</div>
			))}
		</div>
	);
}

export default TestResult;
