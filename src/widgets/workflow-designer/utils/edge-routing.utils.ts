import {getSmoothStepPath, Position} from '@xyflow/react';

import {
  EDGE_ANCHOR_SPREAD_END,
  EDGE_ANCHOR_SPREAD_START,
  EDGE_BEND_PENALTY,
  EDGE_BORDER_RADIUS,
  EDGE_CENTER_RATIO,
  EDGE_CROSSING_PENALTY,
  EDGE_ENDPOINT_GAP,
  EDGE_OVERLAP_PENALTY,
  EDGE_SAME_SIDE_OFFSETS,
  EDGE_STEP_POSITIONS,
  STATE_NODE_HEIGHT,
  STATE_NODE_WIDTH
} from '../constants/flow-canvas.constants';
import type {
  EdgePathGeometry,
  EdgeRouting,
  EdgeRoutingsByRouteId,
  PathSegment,
  StatePositions,
  StateRectangle,
  StateRectanglesByName,
  TransitionRoute
} from '../models/flow-graph.model';
import type {StatePosition} from '../models/workflow-config.model';
import {
  countCrossedRectangles,
  getOverlapLength,
  getPathSegmentsLength,
  getRectangleCenter,
  getSidePoint,
  parsePathPoints,
  toPathSegments
} from './edge-geometry.utils';

type SidePair = [sourceSide: Position, targetSide: Position];

interface RouteRectangles {
  sourceRectangle: StateRectangle;
  targetRectangle: StateRectangle;
  obstacleRectangles: StateRectangle[];
}

interface ScoredRouting {
  routing: EdgeRouting;
  segments: PathSegment[];
  score: number;
}

interface SideEndpoint {
  routeId: string;
  endpointKind: 'source' | 'target';
  otherStateCoordinate: number;
}

const BEND_COMMAND_PATTERN = /Q/g;
const ANCHOR_SPREAD_LENGTH = EDGE_ANCHOR_SPREAD_END - EDGE_ANCHOR_SPREAD_START;

const OPPOSITE_SIDE_PAIRS: SidePair[] = [
  [Position.Right, Position.Left],
  [Position.Left, Position.Right],
  [Position.Bottom, Position.Top],
  [Position.Top, Position.Bottom]
];
const SAME_SIDE_PAIRS: SidePair[] = [
  [Position.Bottom, Position.Bottom],
  [Position.Top, Position.Top],
  [Position.Right, Position.Right],
  [Position.Left, Position.Left]
];
const PERPENDICULAR_SIDE_PAIRS: SidePair[] = [
  [Position.Right, Position.Top],
  [Position.Right, Position.Bottom],
  [Position.Left, Position.Top],
  [Position.Left, Position.Bottom],
  [Position.Top, Position.Left],
  [Position.Top, Position.Right],
  [Position.Bottom, Position.Left],
  [Position.Bottom, Position.Right]
];

const buildCenteredRouting = (
  [sourceSide, targetSide]: SidePair,
  offset: number,
  stepPosition: number
): EdgeRouting => ({
  sourceSide,
  targetSide,
  sourceAnchor: EDGE_CENTER_RATIO,
  targetAnchor: EDGE_CENTER_RATIO,
  offset,
  stepPosition
});

const SELF_LOOP_ROUTING = buildCenteredRouting([Position.Right, Position.Top], EDGE_ENDPOINT_GAP, EDGE_CENTER_RATIO);

export const DEFAULT_EDGE_ROUTING = buildCenteredRouting(
  [Position.Right, Position.Left],
  EDGE_ENDPOINT_GAP,
  EDGE_CENTER_RATIO
);

const ROUTING_CANDIDATES: EdgeRouting[] = [
  ...OPPOSITE_SIDE_PAIRS.flatMap(sidePair =>
    EDGE_STEP_POSITIONS.map(stepPosition => buildCenteredRouting(sidePair, EDGE_ENDPOINT_GAP, stepPosition))
  ),
  ...SAME_SIDE_PAIRS.flatMap(sidePair =>
    EDGE_SAME_SIDE_OFFSETS.map(offset => buildCenteredRouting(sidePair, offset, EDGE_CENTER_RATIO))
  ),
  ...PERPENDICULAR_SIDE_PAIRS.map(sidePair => buildCenteredRouting(sidePair, EDGE_ENDPOINT_GAP, EDGE_CENTER_RATIO))
];

export const buildRoutedEdgePath = (
  sourceRectangle: StateRectangle,
  targetRectangle: StateRectangle,
  routing: EdgeRouting
): EdgePathGeometry => {
  const sourcePoint = getSidePoint(sourceRectangle, routing.sourceSide, routing.sourceAnchor);
  const targetPoint = getSidePoint(targetRectangle, routing.targetSide, routing.targetAnchor);
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: sourcePoint.x,
    sourceY: sourcePoint.y,
    sourcePosition: routing.sourceSide,
    targetX: targetPoint.x,
    targetY: targetPoint.y,
    targetPosition: routing.targetSide,
    borderRadius: EDGE_BORDER_RADIUS,
    offset: routing.offset,
    stepPosition: routing.stepPosition
  });
  return {path, labelX, labelY};
};

const buildStateRectangle = ({x, y}: StatePosition): StateRectangle => ({
  x,
  y,
  width: STATE_NODE_WIDTH,
  height: STATE_NODE_HEIGHT
});

const scoreRouting = (
  routing: EdgeRouting,
  {sourceRectangle, targetRectangle, obstacleRectangles}: RouteRectangles,
  placedSegments: PathSegment[]
): ScoredRouting => {
  const {path} = buildRoutedEdgePath(sourceRectangle, targetRectangle, routing);
  const segments = toPathSegments(parsePathPoints(path));
  const innerSegments = segments.slice(1, -1);
  const crossedStateCount =
    countCrossedRectangles(segments, obstacleRectangles) +
    countCrossedRectangles(innerSegments, [sourceRectangle, targetRectangle], 0);
  const bendCount = path.match(BEND_COMMAND_PATTERN)?.length ?? 0;

  return {
    routing,
    segments,
    score:
      crossedStateCount * EDGE_CROSSING_PENALTY +
      getOverlapLength(segments, placedSegments) * EDGE_OVERLAP_PENALTY +
      getPathSegmentsLength(segments) +
      bendCount * EDGE_BEND_PENALTY
  };
};

const pickBestRouting = (
  route: TransitionRoute,
  stateRectangles: StateRectanglesByName,
  placedSegments: PathSegment[]
): ScoredRouting => {
  const routeRectangles: RouteRectangles = {
    sourceRectangle: stateRectangles[route.from],
    targetRectangle: stateRectangles[route.to],
    obstacleRectangles: Object.entries(stateRectangles)
      .filter(([stateName]) => stateName !== route.from && stateName !== route.to)
      .map(([, rectangle]) => rectangle)
  };

  return ROUTING_CANDIDATES.map(routing => scoreRouting(routing, routeRectangles, placedSegments)).reduce(
    (bestRouting, candidateRouting) => (candidateRouting.score < bestRouting.score ? candidateRouting : bestRouting)
  );
};

const getRouteCenterDistance = (route: TransitionRoute, stateRectangles: StateRectanglesByName): number => {
  const sourceCenter = getRectangleCenter(stateRectangles[route.from]);
  const targetCenter = getRectangleCenter(stateRectangles[route.to]);
  return Math.hypot(targetCenter.x - sourceCenter.x, targetCenter.y - sourceCenter.y);
};

const spreadSharedAnchors = (
  routes: TransitionRoute[],
  routings: EdgeRoutingsByRouteId,
  stateRectangles: StateRectanglesByName
): EdgeRoutingsByRouteId => {
  const endpointsBySide = new Map<string, SideEndpoint[]>();
  const addEndpoint = (stateName: string, side: Position, endpoint: SideEndpoint) => {
    const sideKey = JSON.stringify([stateName, side]);
    endpointsBySide.set(sideKey, [...(endpointsBySide.get(sideKey) ?? []), endpoint]);
  };
  const getOtherStateCoordinate = (side: Position, otherStateName: string): number => {
    const otherStateCenter = getRectangleCenter(stateRectangles[otherStateName]);
    return side === Position.Left || side === Position.Right ? otherStateCenter.y : otherStateCenter.x;
  };

  routes.forEach(route => {
    const routing = routings[route.id];
    addEndpoint(route.from, routing.sourceSide, {
      routeId: route.id,
      endpointKind: 'source',
      otherStateCoordinate: getOtherStateCoordinate(routing.sourceSide, route.to)
    });
    addEndpoint(route.to, routing.targetSide, {
      routeId: route.id,
      endpointKind: 'target',
      otherStateCoordinate: getOtherStateCoordinate(routing.targetSide, route.from)
    });
  });

  const spreadRoutings = {...routings};
  endpointsBySide.forEach(endpoints => {
    endpoints
      .sort((firstEndpoint, secondEndpoint) => firstEndpoint.otherStateCoordinate - secondEndpoint.otherStateCoordinate)
      .forEach((endpoint, endpointIndex) => {
        const anchor = EDGE_ANCHOR_SPREAD_START + (ANCHOR_SPREAD_LENGTH * (endpointIndex + 1)) / (endpoints.length + 1);
        const routing = spreadRoutings[endpoint.routeId];
        spreadRoutings[endpoint.routeId] =
          endpoint.endpointKind === 'source' ? {...routing, sourceAnchor: anchor} : {...routing, targetAnchor: anchor};
      });
  });
  return spreadRoutings;
};

export const computeEdgeRoutings = (
  routes: TransitionRoute[],
  statePositions: StatePositions
): EdgeRoutingsByRouteId => {
  const stateRectangles: StateRectanglesByName = Object.fromEntries(
    Object.entries(statePositions).map(([stateName, position]) => [stateName, buildStateRectangle(position)])
  );
  const routableRoutes = routes.filter(route => stateRectangles[route.from] && stateRectangles[route.to]);
  const placedSegments: PathSegment[] = [];
  const routings: EdgeRoutingsByRouteId = {};

  routableRoutes
    .filter(route => route.from !== route.to)
    .sort(
      (firstRoute, secondRoute) =>
        getRouteCenterDistance(firstRoute, stateRectangles) - getRouteCenterDistance(secondRoute, stateRectangles)
    )
    .forEach(route => {
      const bestRouting = pickBestRouting(route, stateRectangles, placedSegments);
      placedSegments.push(...bestRouting.segments);
      routings[route.id] = bestRouting.routing;
    });
  routableRoutes
    .filter(route => route.from === route.to)
    .forEach(route => {
      routings[route.id] = SELF_LOOP_ROUTING;
    });

  return spreadSharedAnchors(routableRoutes, routings, stateRectangles);
};
