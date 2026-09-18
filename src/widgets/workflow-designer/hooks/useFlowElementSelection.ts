import type {FlowElementSelection, TransitionRoute} from '../models/flow-graph.model';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';

const findSelectedRoute = (selectedElement: FlowElementSelection | null, routes: TransitionRoute[]) =>
  selectedElement?.type === 'route' ? (routes.find(route => route.id === selectedElement.id) ?? null) : null;

const findSelectedStateName = (selectedElement: FlowElementSelection | null, stateNames: string[]) =>
  selectedElement?.type === 'state' && stateNames.includes(selectedElement.id) ? selectedElement.id : null;

export const useFlowElementSelection = (flowName: string, routes: TransitionRoute[], stateNames: string[]) => {
  const flowElementSelection = useWorkflowConfigStore(state => state.flowElementSelection);
  const setFlowElementSelection = useWorkflowConfigStore(state => state.setFlowElementSelection);

  const selectedElement = flowElementSelection?.flowName === flowName ? flowElementSelection : null;

  const selectRoute = (routeId: string) => setFlowElementSelection({type: 'route', id: routeId, flowName});
  const selectState = (stateName: string) => setFlowElementSelection({type: 'state', id: stateName, flowName});
  const clearSelection = () => setFlowElementSelection(null);

  return {
    selectedRoute: findSelectedRoute(selectedElement, routes),
    selectedStateName: findSelectedStateName(selectedElement, stateNames),
    selectRoute,
    selectState,
    clearSelection
  };
};
