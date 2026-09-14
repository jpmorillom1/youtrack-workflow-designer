import {useState} from 'react';

import type {FlowElementSelection, TransitionRoute} from '../models/flow-graph.model';

export const useFlowElementSelection = (routes: TransitionRoute[], stateNames: string[]) => {
  const [selectedElement, setSelectedElement] = useState<FlowElementSelection | null>(null);

  const selectedRoute =
    selectedElement?.type === 'route' ? (routes.find(route => route.id === selectedElement.id) ?? null) : null;
  const selectedStateName =
    selectedElement?.type === 'state' && stateNames.includes(selectedElement.id) ? selectedElement.id : null;

  const selectRoute = (routeId: string) => setSelectedElement({type: 'route', id: routeId});
  const selectState = (stateName: string) => setSelectedElement({type: 'state', id: stateName});
  const clearSelection = () => setSelectedElement(null);

  return {selectedRoute, selectedStateName, selectRoute, selectState, clearSelection};
};
