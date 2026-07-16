import TanStackTable from 'components/TanStackTableView';

import {
	getInvalidValueTooltipText,
	InfraMonitoringEntity,
} from '../constants';

export function ValidateColumnValueWrapper({
	children,
	value,
	entity,
	attribute,
	rowId,
}: {
	children: React.ReactNode;
	value: number;
	entity?: InfraMonitoringEntity;
	attribute?: string;
	rowId: string;
}): JSX.Element {
	if (value === -1) {
		let element = <TanStackTable.Text>-</TanStackTable.Text>;
		if (entity && attribute) {
			element = (
				<TanStackTable.HoverTooltip
					rowId={rowId}
					title={getInvalidValueTooltipText(entity, attribute)}
				>
					{element}
				</TanStackTable.HoverTooltip>
			);
		}

		return element;
	}

	return <>{children}</>;
}
