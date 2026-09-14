import {EdgeLabelRenderer} from '@xyflow/react';

import {MESSAGES} from '../../../constants/messages.constants';
import {useTransitionRouteSelection} from '../../../contexts/TransitionRouteSelectionContext';
import type {TransitionRoute} from '../../../models/flow-graph.model';
import {joinClassNames} from '../../../utils/class-name.utils';

interface TransitionEdgeLabelProps {
  route: TransitionRoute;
  isSelected: boolean;
  labelX: number;
  labelY: number;
}

export const TransitionEdgeLabel = ({route, isSelected, labelX, labelY}: TransitionEdgeLabelProps) => {
  const selectRoute = useTransitionRouteSelection();
  const [effectiveTransition, ...shadowedTransitions] = route.transitions;
  const isUnnamed = effectiveTransition.name.trim() === '';
  const transitionLabelClassName = joinClassNames(
    'transition-label nodrag nopan',
    isSelected && 'transition-label--selected',
    isUnnamed && 'transition-label--unnamed'
  );

  return (
    <EdgeLabelRenderer>
      <button
        type="button"
        className={transitionLabelClassName}
        style={{transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`}}
        title={MESSAGES.showRouteDetails}
        aria-pressed={isSelected}
        onClick={() => selectRoute(route.id)}
      >
        <span className="transition-label__name">
          {isUnnamed ? MESSAGES.unnamedTransition : effectiveTransition.name}
        </span>
        {shadowedTransitions.length > 0 && (
          <span className="transition-label__count">
            {MESSAGES.additionalTransitionCount(shadowedTransitions.length)}
          </span>
        )}
      </button>
    </EdgeLabelRenderer>
  );
};
