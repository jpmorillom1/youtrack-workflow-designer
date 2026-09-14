import type {Edge, Node, Position} from '@xyflow/react';

import type {STATE_NODE_TYPE, TRANSITION_EDGE_TYPE} from '../constants/flow-canvas.constants';
import type {StatePosition, Transition} from './workflow-config.model';

export interface RouteEndpoints {
  id: string;
  from: string;
  to: string;
}

export interface TransitionRoute extends RouteEndpoints {
  transitions: Transition[];
}

export type FlowElementSelection = {type: 'route'; id: string} | {type: 'state'; id: string};

export type TransitionEffectStatus = 'effective' | 'shadowed';

export interface FlowCanvasGraph {
  flowName: string;
  routes: TransitionRoute[];
  routeEndpoints: RouteEndpoints[];
  stateNames: string[];
  statePositions: StatePositions;
  initialStateName: string | null;
}

export interface PathPoint {
  x: number;
  y: number;
}

export interface PathSegment {
  start: PathPoint;
  end: PathPoint;
}

export interface StateRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EdgeRouting {
  sourceSide: Position;
  targetSide: Position;
  sourceAnchor: number;
  targetAnchor: number;
  offset: number;
  stepPosition: number;
}

export interface EdgePathGeometry {
  path: string;
  labelX: number;
  labelY: number;
}

export type StatePositions = Record<string, StatePosition>;
export type StateRectanglesByName = Record<string, StateRectangle>;
export type EdgeRoutingsByRouteId = Record<string, EdgeRouting>;

export type StateNodeData = {
  stateName: string;
  isInitial: boolean;
};

export type TransitionEdgeData = {
  route: TransitionRoute;
  routing: EdgeRouting;
};

export type StateFlowNode = Node<StateNodeData, typeof STATE_NODE_TYPE>;
export type TransitionFlowEdge = Edge<TransitionEdgeData, typeof TRANSITION_EDGE_TYPE>;
