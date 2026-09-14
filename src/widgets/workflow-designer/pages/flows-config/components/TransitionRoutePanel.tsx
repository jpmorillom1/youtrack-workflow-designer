import Button from '@jetbrains/ring-ui-built/components/button/button';

import {SidePanel} from '../../../components/SidePanel';
import {MESSAGES} from '../../../constants/messages.constants';
import type {TransitionEffectStatus, TransitionRoute} from '../../../models/flow-graph.model';
import type {FlowEditActions} from '../../../stores/workflow-config.store';
import {TransitionEditor} from './TransitionEditor';

interface TransitionRoutePanelProps {
  route: TransitionRoute;
  availableRoleNames: string[];
  focusedTransitionId: string | null;
  flowEditActions: FlowEditActions;
  onTransitionAdd: () => void;
  onClose: () => void;
}

const resolveTransitionEffectStatus = (
  transitionIndex: number,
  hasShadowedTransitions: boolean
): TransitionEffectStatus | null => {
  if (!hasShadowedTransitions) {
    return null;
  }
  return transitionIndex === 0 ? 'effective' : 'shadowed';
};

export const TransitionRoutePanel = ({
  route,
  availableRoleNames,
  focusedTransitionId,
  flowEditActions,
  onTransitionAdd,
  onClose
}: TransitionRoutePanelProps) => {
  const hasShadowedTransitions = route.transitions.length > 1;

  return (
    <SidePanel
      label={MESSAGES.routePanelLabel}
      title={
        <>
          <span>{route.from}</span>
          <span className="side-panel__arrow" aria-hidden>
            {MESSAGES.directionArrow}
          </span>
          <span>{route.to}</span>
        </>
      }
      onClose={onClose}
    >
      <p className="side-panel__summary">{MESSAGES.routeTransitionCount(route.transitions.length)}</p>
      {hasShadowedTransitions && <p className="side-panel__notice">{MESSAGES.onlyFirstTransitionApplies}</p>}

      <ol className="route-panel__list">
        {route.transitions.map((transition, transitionIndex) => (
          <TransitionEditor
            key={transition.id}
            transition={transition}
            evaluationOrder={transitionIndex + 1}
            effectStatus={resolveTransitionEffectStatus(transitionIndex, hasShadowedTransitions)}
            availableRoleNames={availableRoleNames}
            shouldFocusName={transition.id === focusedTransitionId}
            onChange={transitionPatch => flowEditActions.updateTransition(transition.id, transitionPatch)}
            onMakeEffective={() => flowEditActions.makeTransitionEffective(transition.id)}
            onRemove={() => flowEditActions.removeTransition(transition.id)}
          />
        ))}
      </ol>

      <div className="side-panel__actions">
        <Button onClick={onTransitionAdd}>{MESSAGES.addTransition}</Button>
      </div>
    </SidePanel>
  );
};
