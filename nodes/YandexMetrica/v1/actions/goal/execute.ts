import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';

import { jsonParameter, omitEmpty } from '../../helpers/request';
import { crudExecute } from '../shared/crud';

/**
 * The goal object, assembled from the fields the node offers.
 *
 * One field of the node, Depth or Seconds, feeds two of Metrica's: a page-depth
 * goal counts pages in `depth`, a duration goal counts seconds in `duration`.
 * The duration goal is `visit_duration` to Metrica; the node's own value for it
 * stays `time`, because saved workflows hold it.
 */
function buildBody(this: IExecuteFunctions, itemIndex: number): IDataObject {
	const type = this.getNodeParameter('type', itemIndex, 'action') as string;

	const conditions = (
		(this.getNodeParameter('conditions', itemIndex, {}) as IDataObject).condition ?? []
	) as IDataObject[];

	const goal: IDataObject = omitEmpty({
		name: this.getNodeParameter('name', itemIndex, ''),
		type: type === 'time' ? 'visit_duration' : type,
		default_price: this.getNodeParameter('defaultPrice', itemIndex, 0) || undefined,
		is_favorite: this.getNodeParameter('isFavorite', itemIndex, false) ? 1 : undefined,
	});

	if (type === 'number') {
		goal.depth = this.getNodeParameter('depth', itemIndex, 2);
	} else if (type === 'time') {
		goal.duration = this.getNodeParameter('depth', itemIndex, 2);
	} else if (conditions.length > 0) {
		goal.conditions = conditions.map((condition) => ({
			type: condition.type,
			url: condition.url,
		}));
	}

	const raw = jsonParameter.call(this, 'goalJson', 'Raw Goal JSON', itemIndex);
	if (raw !== undefined && typeof raw === 'object') Object.assign(goal, raw as IDataObject);

	return goal;
}

export const execute = crudExecute({
	resource: 'goal',
	label: 'Goal',
	idName: 'goalId',
	listPath: 'goals',
	itemPath: 'goal',
	listKey: 'goals',
	itemKey: 'goal',
	buildBody,
});
