import {useMemo} from 'react';

import type {RouteEndpoints, TransitionRoute} from '../models/flow-graph.model';
import type {FlowDesigner} from '../models/workflow-config.model';
import {computeAutoLayout, resolveStatePositions} from '../utils/flow-layout.utils';
import {collectStateNames} from '../utils/workflow-config.utils';

const toRouteEndpoints = ({id, from, to}: TransitionRoute): RouteEndpoints => ({id, from, to});

export const useFlowLayout = (routes: TransitionRoute[], flowDesigner: FlowDesigner) => {
  const stateNamesKey = JSON.stringify(collectStateNames(routes, flowDesigner));
  const routeEndpointsKey = JSON.stringify(routes.map(toRouteEndpoints));

  const stateNames = useMemo<string[]>(() => JSON.parse(stateNamesKey), [stateNamesKey]);
  const routeEndpoints = useMemo<RouteEndpoints[]>(() => JSON.parse(routeEndpointsKey), [routeEndpointsKey]);

  const initialStateName = flowDesigner.initial;
  const autoLayoutPositions = useMemo(
    () => computeAutoLayout(stateNames, routeEndpoints, initialStateName),
    [stateNames, routeEndpoints, initialStateName]
  );
  const statePositions = useMemo(
    () => resolveStatePositions(stateNames, flowDesigner.layout, autoLayoutPositions),
    [stateNames, flowDesigner.layout, autoLayoutPositions]
  );

  return {stateNames, routeEndpoints, statePositions};
};
