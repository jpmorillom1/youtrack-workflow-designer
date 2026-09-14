import dagre from '@dagrejs/dagre';

import {
  LAYOUT_NODE_SEPARATION,
  LAYOUT_RANK_DIRECTION,
  LAYOUT_RANK_SEPARATION,
  STATE_NODE_HEIGHT,
  STATE_NODE_WIDTH
} from '../constants/flow-canvas.constants';
import type {RouteEndpoints, StatePositions} from '../models/flow-graph.model';
import {findEquivalentName} from './name.utils';
import {halve} from './number.utils';

interface LayoutEdge {
  from: string;
  to: string;
}

const buildTargetStateNamesBySource = (stateNames: string[], routes: RouteEndpoints[]): Map<string, string[]> => {
  const targetStateNamesBySource = new Map<string, string[]>(stateNames.map(stateName => [stateName, []]));
  routes.forEach(route => {
    if (route.from !== route.to) {
      targetStateNamesBySource.get(route.from)?.push(route.to);
    }
  });
  return targetStateNamesBySource;
};

const collectLayoutEdges = (stateNames: string[], routes: RouteEndpoints[], rootStateName: string): LayoutEdge[] => {
  const targetStateNamesBySource = buildTargetStateNamesBySource(stateNames, routes);
  const visitedStateNames = new Set<string>();
  const stateNamesInCurrentPath = new Set<string>();
  const layoutEdges: LayoutEdge[] = [];

  const visitDepthFirst = (stateName: string) => {
    visitedStateNames.add(stateName);
    stateNamesInCurrentPath.add(stateName);
    targetStateNamesBySource.get(stateName)?.forEach(targetStateName => {
      if (stateNamesInCurrentPath.has(targetStateName)) {
        return;
      }
      layoutEdges.push({from: stateName, to: targetStateName});
      if (!visitedStateNames.has(targetStateName)) {
        visitDepthFirst(targetStateName);
      }
    });
    stateNamesInCurrentPath.delete(stateName);
  };

  visitDepthFirst(rootStateName);
  stateNames.forEach(stateName => {
    if (!visitedStateNames.has(stateName)) {
      layoutEdges.push({from: rootStateName, to: stateName});
      visitDepthFirst(stateName);
    }
  });

  return layoutEdges;
};

export const computeAutoLayout = (
  stateNames: string[],
  routes: RouteEndpoints[],
  initialStateName: string | null
): StatePositions => {
  if (stateNames.length === 0) {
    return {};
  }

  const rootStateName =
    (initialStateName !== null ? findEquivalentName(stateNames, initialStateName) : undefined) ?? stateNames[0];

  const layoutGraph = new dagre.graphlib.Graph();
  layoutGraph.setGraph({
    rankdir: LAYOUT_RANK_DIRECTION,
    nodesep: LAYOUT_NODE_SEPARATION,
    ranksep: LAYOUT_RANK_SEPARATION
  });
  layoutGraph.setDefaultEdgeLabel(() => ({}));

  stateNames.forEach(stateName => layoutGraph.setNode(stateName, {width: STATE_NODE_WIDTH, height: STATE_NODE_HEIGHT}));
  collectLayoutEdges(stateNames, routes, rootStateName).forEach(layoutEdge =>
    layoutGraph.setEdge(layoutEdge.from, layoutEdge.to)
  );

  dagre.layout(layoutGraph);

  return Object.fromEntries(
    stateNames.map(stateName => {
      const nodeCenter = layoutGraph.node(stateName);
      return [stateName, {x: nodeCenter.x - halve(STATE_NODE_WIDTH), y: nodeCenter.y - halve(STATE_NODE_HEIGHT)}];
    })
  );
};

export const resolveStatePositions = (
  stateNames: string[],
  savedStatePositions: StatePositions,
  autoLayoutPositions: StatePositions
): StatePositions =>
  Object.fromEntries(
    stateNames.map(stateName => [stateName, savedStatePositions[stateName] ?? autoLayoutPositions[stateName]])
  );
