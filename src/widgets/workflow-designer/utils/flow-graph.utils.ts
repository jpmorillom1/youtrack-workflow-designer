import {type InternalNode, MarkerType} from '@xyflow/react';

import {
  ARROW_MARKER_COLOR,
  ARROW_MARKER_SIZE,
  SELECTED_ARROW_MARKER_COLOR,
  STATE_NODE_HEIGHT,
  STATE_NODE_TYPE,
  STATE_NODE_WIDTH,
  TRANSITION_EDGE_TYPE
} from '../constants/flow-canvas.constants';
import type {
  EdgeRoutingsByRouteId,
  StateFlowNode,
  StatePositions,
  StateRectangle,
  TransitionFlowEdge,
  TransitionRoute
} from '../models/flow-graph.model';
import type {Transition} from '../models/workflow-config.model';
import {DEFAULT_EDGE_ROUTING} from './edge-routing.utils';
import {findEquivalentName, isEquivalentName, toComparableName} from './name.utils';
import {collectStateNames} from './workflow-config.utils';

export const buildRouteId = (from: string, to: string): string =>
  `route:${JSON.stringify([toComparableName(from), toComparableName(to)])}`;

export const groupTransitionsByRoute = (transitions: Transition[]): TransitionRoute[] => {
  const stateNames = collectStateNames(transitions);
  const toCanonicalStateName = (stateName: string) => findEquivalentName(stateNames, stateName) ?? stateName;
  const routesById = new Map<string, TransitionRoute>();

  transitions.forEach(transition => {
    const routeId = buildRouteId(transition.from, transition.to);
    const existingRoute = routesById.get(routeId);
    if (existingRoute) {
      existingRoute.transitions.push(transition);
      return;
    }
    routesById.set(routeId, {
      id: routeId,
      from: toCanonicalStateName(transition.from),
      to: toCanonicalStateName(transition.to),
      transitions: [transition]
    });
  });

  return [...routesById.values()];
};

export const toMeasuredStateRectangle = (node: InternalNode<StateFlowNode>): StateRectangle => ({
  x: node.internals.positionAbsolute.x,
  y: node.internals.positionAbsolute.y,
  width: node.measured.width ?? node.width ?? STATE_NODE_WIDTH,
  height: node.measured.height ?? node.height ?? STATE_NODE_HEIGHT
});

export const buildStateNodes = (
  stateNames: string[],
  statePositions: StatePositions,
  initialStateName: string | null,
  selectedStateName: string | null
): StateFlowNode[] =>
  stateNames.map(stateName => ({
    id: stateName,
    type: STATE_NODE_TYPE,
    position: statePositions[stateName],
    selected: stateName === selectedStateName,
    width: STATE_NODE_WIDTH,
    height: STATE_NODE_HEIGHT,
    data: {stateName, isInitial: initialStateName !== null && isEquivalentName(stateName, initialStateName)}
  }));

export const buildTransitionEdges = (
  routes: TransitionRoute[],
  selectedRouteId: string | null,
  edgeRoutings: EdgeRoutingsByRouteId
): TransitionFlowEdge[] =>
  routes.map(route => {
    const isSelected = route.id === selectedRouteId;
    return {
      id: route.id,
      type: TRANSITION_EDGE_TYPE,
      source: route.from,
      target: route.to,
      selected: isSelected,
      zIndex: isSelected ? 1 : 0,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: ARROW_MARKER_SIZE,
        height: ARROW_MARKER_SIZE,
        color: isSelected ? SELECTED_ARROW_MARKER_COLOR : ARROW_MARKER_COLOR
      },
      data: {route, routing: edgeRoutings[route.id] ?? DEFAULT_EDGE_ROUTING}
    };
  });
