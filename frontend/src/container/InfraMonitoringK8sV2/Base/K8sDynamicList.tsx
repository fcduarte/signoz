import { useMemo } from 'react';

import { useInfraMonitoringCategory } from '../hooks';
import { getEntityConfig } from './entityConfigRegistry';
import { K8sBaseList } from './K8sBaseList';
import K8sBaseDetails from './K8sBaseDetails';

export interface K8sDynamicListProps {
	controlListPrefix?: React.ReactNode;
	leftFilters?: React.ReactNode;
}

/**
 * Dynamic list component that renders the correct K8sBaseList + K8sBaseDetails
 * based on the selected category. Stays mounted across category changes to
 * minimize unmount/mount penalty.
 */
export function K8sDynamicList({
	controlListPrefix,
	leftFilters,
}: K8sDynamicListProps): JSX.Element | null {
	const [selectedCategory] = useInfraMonitoringCategory();

	const config = useMemo(
		() => getEntityConfig(selectedCategory),
		[selectedCategory],
	);

	if (!config) {
		return null;
	}

	const { list, details } = config;

	return (
		<>
			<K8sBaseList
				controlListPrefix={controlListPrefix}
				leftFilters={leftFilters}
				entity={list.entity}
				tableColumns={list.tableColumns}
				fetchListData={list.fetchListData}
				getRowKey={list.getRowKey}
				getItemKey={list.getItemKey}
				eventCategory={list.eventCategory}
				detailsQueryKeyPrefix={list.detailsQueryKeyPrefix}
			/>

			<K8sBaseDetails
				category={details.category}
				eventCategory={details.eventCategory}
				getSelectedItemExpression={details.getSelectedItemExpression}
				fetchEntityData={details.fetchEntityData}
				getEntityName={details.getEntityName}
				getInitialLogTracesExpression={details.getInitialLogTracesExpression}
				getInitialEventsExpression={details.getInitialEventsExpression}
				metadataConfig={details.metadataConfig}
				countsConfig={details.countsConfig}
				getCountsFilterExpression={details.getCountsFilterExpression}
				entityWidgetInfo={details.entityWidgetInfo}
				getEntityQueryPayload={details.getEntityQueryPayload}
				queryKeyPrefix={details.queryKeyPrefix}
				hideDetailViewTabs={details.hideDetailViewTabs}
				customTabs={details.customTabs}
			/>
		</>
	);
}

export default K8sDynamicList;
