import {useCallback, useMemo, useState} from 'react';

import {EMPTY_TRANSITIONS} from '../constants/workflow.constants';
import type {TransitionRoute} from '../models/flow-graph.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {groupTransitionsByRoute} from '../utils/flow-graph.utils';

export const useFlowSelection = (config: WorkflowConfig) => {
  const [preferredFlowName, setPreferredFlowName] = useState<string | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  const flowNames = Object.keys(config.flows);
  const selectedFlowName =
    preferredFlowName !== null && flowNames.includes(preferredFlowName) ? preferredFlowName : (flowNames[0] ?? null);

  const selectedTransitions = selectedFlowName === null ? EMPTY_TRANSITIONS : config.flows[selectedFlowName];
  const selectedFlowRoutes = useMemo(() => groupTransitionsByRoute(selectedTransitions), [selectedTransitions]);
  const selectedRoute = selectedFlowRoutes.find(route => route.id === selectedRouteId) ?? null;

  const selectFlow = useCallback((flowName: string) => {
    setPreferredFlowName(flowName);
    setSelectedRouteId(null);
  }, []);
  const selectRoute = useCallback((route: TransitionRoute) => setSelectedRouteId(route.id), []);
  const clearSelectedRoute = useCallback(() => setSelectedRouteId(null), []);

  return {selectedFlowName, selectedFlowRoutes, selectedRoute, selectFlow, selectRoute, clearSelectedRoute};
};
