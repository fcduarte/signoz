import {
	createInteractionTracker,
	measureTrack as measureTrackLib,
	perfNow,
	type DevtoolsColor,
	type PerfProperties,
} from 'lib/perfDevtools';

export { perfNow };

const TABLE_TRACK_GROUP = 'SigNoz Table';

interface TrackEntryOptions {
	track: string;
	color?: DevtoolsColor;
	tooltipText?: string;
	properties?: PerfProperties;
}

export function measureTrack(
	name: string,
	start: number,
	{ track, color, tooltipText, properties }: TrackEntryOptions,
): void {
	measureTrackLib(name, start, {
		trackGroup: TABLE_TRACK_GROUP,
		track,
		color,
		tooltipText,
		properties,
	});
}

const hoverTracker = createInteractionTracker(
	TABLE_TRACK_GROUP,
	'Hover',
	'Row hover',
);

export const beginHover = hoverTracker.begin;
export const endHover = hoverTracker.end;
