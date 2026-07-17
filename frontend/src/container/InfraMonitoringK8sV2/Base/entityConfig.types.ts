import { TableColumnDef } from 'components/TanStackTableView';
import { InfraMonitoringEvents } from 'constants/events';
import { GetQueryResultsProps } from 'lib/dashboard/getQueryResults';
import APIError from 'types/api/error';
import { Querybuildertypesv5QueryWarnDataDTO } from 'api/generated/services/sigNoz.schemas';

import { InfraMonitoringEntity } from '../constants';
import { SelectedItemParams } from '../hooks';
import {
	K8sBaseFilters,
	K8sDetailsCountConfig,
	K8sDetailsCustomTab,
	K8sDetailsFilters,
	K8sDetailsMetadataConfig,
	K8sDetailsWidgetInfo,
} from './types';

/** Base type constraint for K8s entity data */
export type K8sEntityData = { meta?: Record<string, string> | null };

export type K8sListFetchResponse<T> = {
	type?: 'list' | 'grouped_list';
	records?: T[];
	data?: T[];
	total: number;
	error?: APIError | null;
	rawData?: unknown;
	endTimeBeforeRetention?: boolean;
	warning?: Querybuildertypesv5QueryWarnDataDTO | null;
};

export type K8sEntityFetchResponse<T> = {
	data: T | null;
	error?: APIError | null;
};

/**
 * Configuration for list view of an entity.
 */
export interface K8sEntityListConfig<
	T extends K8sEntityData,
	TItemKey extends string | SelectedItemParams = string,
> {
	entity: InfraMonitoringEntity;
	eventCategory: InfraMonitoringEvents;
	tableColumns: TableColumnDef<T>[];
	fetchListData: (
		filters: K8sBaseFilters,
		signal?: AbortSignal,
	) => Promise<K8sListFetchResponse<T>>;
	getRowKey: (record: T) => string;
	getItemKey: (record: T) => TItemKey;
	detailsQueryKeyPrefix: string;
}

/**
 * Configuration for details view of an entity.
 */
export interface K8sEntityDetailsConfig<T extends K8sEntityData> {
	category: InfraMonitoringEntity;
	eventCategory: InfraMonitoringEvents;
	queryKeyPrefix: string;
	getSelectedItemExpression: (params: SelectedItemParams) => string;
	fetchEntityData: (
		filters: K8sDetailsFilters,
		signal?: AbortSignal,
	) => Promise<K8sEntityFetchResponse<T>>;
	getEntityName: (entity: T) => string;
	getInitialLogTracesExpression: (entity: T) => string;
	getInitialEventsExpression: (entity: T) => string;
	metadataConfig: K8sDetailsMetadataConfig<T>[];
	entityWidgetInfo: K8sDetailsWidgetInfo[];
	getEntityQueryPayload: (
		entity: T,
		start: number,
		end: number,
		dotMetricsEnabled: boolean,
	) => GetQueryResultsProps[];
	countsConfig?: K8sDetailsCountConfig<T>[];
	getCountsFilterExpression?: (entity: T) => string;
	hideDetailViewTabs?: boolean;
	customTabs?: K8sDetailsCustomTab<T>[];
}

/**
 * Full configuration for an entity (list + details).
 */
export interface K8sEntityConfig<
	T extends K8sEntityData,
	TItemKey extends string | SelectedItemParams = string,
> {
	list: K8sEntityListConfig<T, TItemKey>;
	details: K8sEntityDetailsConfig<T>;
}
