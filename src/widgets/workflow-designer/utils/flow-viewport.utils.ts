import {getNodesBounds, getViewportForBounds, type Transform, type Viewport} from '@xyflow/react';

import {
  CANVAS_MAX_ZOOM,
  CANVAS_MIN_ZOOM,
  FIT_VIEW_PADDING,
  OPENING_VIEWPORT_MIN_ZOOM,
  OPENING_VIEWPORT_SIDE_PADDING,
  STATE_NODE_HEIGHT,
  STATE_NODE_WIDTH
} from '../constants/flow-canvas.constants';
import type {StateFlowNode} from '../models/flow-graph.model';
import type {StatePosition} from '../models/workflow-config.model';
import {isEquivalentName} from './name.utils';
import {halve} from './number.utils';

const EMPTY_CANVAS_VIEWPORT: Viewport = {x: 0, y: 0, zoom: 1};

const getInitialStateCenterY = (nodes: StateFlowNode[], initialStateName: string | null): number => {
  const initialStateNode =
    nodes.find(node => initialStateName !== null && isEquivalentName(node.id, initialStateName)) ?? nodes[0];
  return initialStateNode.position.y + halve(STATE_NODE_HEIGHT);
};

export const computeOpeningViewport = (
  nodes: StateFlowNode[],
  initialStateName: string | null,
  containerWidth: number,
  containerHeight: number
): Viewport => {
  if (nodes.length === 0) {
    return EMPTY_CANVAS_VIEWPORT;
  }

  const nodesBounds = getNodesBounds(nodes);
  const fittedViewport = getViewportForBounds(
    nodesBounds,
    containerWidth,
    containerHeight,
    CANVAS_MIN_ZOOM,
    CANVAS_MAX_ZOOM,
    FIT_VIEW_PADDING
  );
  if (fittedViewport.zoom >= OPENING_VIEWPORT_MIN_ZOOM) {
    return fittedViewport;
  }

  const openingZoom = OPENING_VIEWPORT_MIN_ZOOM;
  const scaledFlowHeight = nodesBounds.height * openingZoom;
  const viewportY =
    scaledFlowHeight <= containerHeight
      ? halve(containerHeight - scaledFlowHeight) - nodesBounds.y * openingZoom
      : halve(containerHeight) - getInitialStateCenterY(nodes, initialStateName) * openingZoom;

  return {x: OPENING_VIEWPORT_SIDE_PADDING - nodesBounds.x * openingZoom, y: viewportY, zoom: openingZoom};
};

export const computeViewportCenterStatePosition = (
  containerWidth: number,
  containerHeight: number,
  [viewportX, viewportY, zoom]: Transform
): StatePosition => ({
  x: Math.round((halve(containerWidth) - viewportX) / zoom - halve(STATE_NODE_WIDTH)),
  y: Math.round((halve(containerHeight) - viewportY) / zoom - halve(STATE_NODE_HEIGHT))
});
