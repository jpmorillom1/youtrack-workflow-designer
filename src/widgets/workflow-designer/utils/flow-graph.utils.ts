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

export const groupTransitionsByRoute = (transitions: Transition[]): TransitionRoute[] => {
  const routesByKey = new Map<string, TransitionRoute>();

  transitions.forEach(transition => {
    const routeKey = JSON.stringify([transition.from, transition.to]);
    const existingRoute = routesByKey.get(routeKey);
    if (existingRoute) {
      existingRoute.transitions.push(transition);
      return;
    }
    routesByKey.set(routeKey, {
      id: `route:${routeKey}`,
      from: transition.from,
      to: transition.to,
      transitions: [transition]
    });
  });

  return [...routesByKey.values()];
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
  initialStateName: string | null
): StateFlowNode[] =>
  stateNames.map(stateName => ({
    id: stateName,
    type: STATE_NODE_TYPE,
    position: statePositions[stateName],
    width: STATE_NODE_WIDTH,
    height: STATE_NODE_HEIGHT,
    data: {stateName, isInitial: stateName === initialStateName}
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
