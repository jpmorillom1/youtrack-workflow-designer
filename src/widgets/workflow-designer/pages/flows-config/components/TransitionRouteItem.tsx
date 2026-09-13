import Tag, {TagType} from '@jetbrains/ring-ui-built/components/tag/tag';

import {MESSAGES} from '../../../constants/messages.constants';
import type {TransitionEffectStatus} from '../../../models/flow-graph.model';
import type {Transition} from '../../../models/workflow-config.model';

interface TransitionRouteItemProps {
  transition: Transition;
  evaluationOrder: number;
  effectStatus: TransitionEffectStatus | null;
}

export const TransitionRouteItem = ({transition, evaluationOrder, effectStatus}: TransitionRouteItemProps) => (
  <li className={effectStatus === 'shadowed' ? 'route-item route-item--shadowed' : 'route-item'}>
    <div className="route-item__header">
      <span className="route-item__position">{evaluationOrder}</span>
      <span className="route-item__name">{transition.name || MESSAGES.unnamedTransition}</span>
      {effectStatus === 'effective' && <Tag tagType={TagType.SUCCESS}>{MESSAGES.effectiveTransition}</Tag>}
      {effectStatus === 'shadowed' && <Tag tagType={TagType.WARNING}>{MESSAGES.shadowedTransition}</Tag>}
    </div>

    <div className="route-item__roles">
      {transition.roles.length === 0 ? (
        <span className="route-item__any-user">{MESSAGES.anyUser}</span>
      ) : (
        transition.roles.map(role => (
          <Tag key={role} readOnly>
            {role}
          </Tag>
        ))
      )}
    </div>
  </li>
);
