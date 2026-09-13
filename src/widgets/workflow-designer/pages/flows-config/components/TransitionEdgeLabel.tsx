import {EdgeLabelRenderer} from '@xyflow/react';

import {MESSAGES} from '../../../constants/messages.constants';
import {useTransitionRouteSelection} from '../../../contexts/TransitionRouteSelectionContext';
import type {TransitionRoute} from '../../../models/flow-graph.model';

interface TransitionEdgeLabelProps {
  route: TransitionRoute;
  isSelected: boolean;
  labelX: number;
  labelY: number;
}

export const TransitionEdgeLabel = ({route, isSelected, labelX, labelY}: TransitionEdgeLabelProps) => {
  const selectRoute = useTransitionRouteSelection();
  const [effectiveTransition, ...shadowedTransitions] = route.transitions;

  return (
    <EdgeLabelRenderer>
      <button
        type="button"
        className={`transition-label nodrag nopan${isSelected ? ' transition-label--selected' : ''}`}
        style={{transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`}}
        title={MESSAGES.showRouteDetails}
        aria-pressed={isSelected}
        onClick={() => selectRoute(route)}
      >
        <span className="transition-label__name">{effectiveTransition.name || MESSAGES.unnamedTransition}</span>
        {shadowedTransitions.length > 0 && (
          <span className="transition-label__count">{`+${shadowedTransitions.length}`}</span>
        )}
      </button>
    </EdgeLabelRenderer>
  );
};
