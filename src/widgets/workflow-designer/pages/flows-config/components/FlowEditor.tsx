import {useState} from 'react';

import {useFlowElementSelection} from '../../../hooks/useFlowElementSelection';
import {useFlowLayout} from '../../../hooks/useFlowLayout';
import type {FlowCanvasGraph} from '../../../models/flow-graph.model';
import type {FlowDesigner, Transition} from '../../../models/workflow-config.model';
import {createFlowEditActions, useWorkflowConfigStore} from '../../../stores/workflow-config.store';
import {buildRouteId, groupTransitionsByRoute} from '../../../utils/flow-graph.utils';
import {includesEquivalentName, isEquivalentName} from '../../../utils/name.utils';
import {FlowCanvas} from './FlowCanvas';
import {StateDetailsPanel} from './StateDetailsPanel';
import {TransitionRoutePanel} from './TransitionRoutePanel';

interface FlowEditorProps {
  flowName: string;
  transitions: Transition[];
  flowDesigner: FlowDesigner;
  projectStateNames: string[];
}

export const FlowEditor = ({flowName, transitions, flowDesigner, projectStateNames}: FlowEditorProps) => {
  const roleNames = useWorkflowConfigStore(state => state.roleNames);
  const [focusedTransitionId, setFocusedTransitionId] = useState<string | null>(null);

  const routes = groupTransitionsByRoute(transitions);
  const {stateNames, routeEndpoints, statePositions} = useFlowLayout(routes, flowDesigner);
  const {selectedRoute, selectedStateName, selectRoute, selectState, clearSelection} = useFlowElementSelection(
    flowName,
    routes,
    stateNames
  );
  const flowEditActions = createFlowEditActions(flowName, statePositions);

  const createTransition = (from: string, to: string) => {
    const transitionId = flowEditActions.addTransition(from, to);
    if (transitionId) {
      setFocusedTransitionId(transitionId);
      selectRoute(buildRouteId(from, to));
    }
  };

  const flowGraph: FlowCanvasGraph = {
    flowName,
    routes,
    routeEndpoints,
    stateNames,
    statePositions,
    initialStateName: flowDesigner.initial
  };

  return (
    <div className="flow-workspace">
      <FlowCanvas
        flowGraph={flowGraph}
        projectStateNames={projectStateNames}
        selectedRouteId={selectedRoute?.id ?? null}
        selectedStateName={selectedStateName}
        onRouteSelect={selectRoute}
        onStateSelect={selectState}
        onSelectionClear={clearSelection}
        onTransitionCreate={createTransition}
        onStateAdd={flowEditActions.addState}
      />

      {selectedRoute && (
        <TransitionRoutePanel
          key={selectedRoute.id}
          route={selectedRoute}
          availableRoleNames={roleNames}
          focusedTransitionId={focusedTransitionId}
          flowEditActions={flowEditActions}
          onTransitionAdd={() => createTransition(selectedRoute.from, selectedRoute.to)}
          onClose={clearSelection}
        />
      )}

      {selectedStateName !== null && (
        <StateDetailsPanel
          key={selectedStateName}
          stateName={selectedStateName}
          transitions={transitions}
          isInitial={flowDesigner.initial !== null && isEquivalentName(selectedStateName, flowDesigner.initial)}
          isInProjectBundle={includesEquivalentName(projectStateNames, selectedStateName)}
          onInitialStateSet={() => flowEditActions.setInitialState(selectedStateName)}
          onRemove={() => flowEditActions.removeState(selectedStateName)}
          onClose={clearSelection}
        />
      )}
    </div>
  );
};
