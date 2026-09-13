export const STATE_NODE_TYPE = 'state';
export const TRANSITION_EDGE_TYPE = 'transition';

export const STATE_NODE_WIDTH = 184;
export const STATE_NODE_HEIGHT = 48;

export const LAYOUT_RANK_DIRECTION = 'LR';
export const LAYOUT_NODE_SEPARATION = 72;
export const LAYOUT_RANK_SEPARATION = 120;

export const EDGE_BORDER_RADIUS = 8;
export const EDGE_ENDPOINT_GAP = 24;
export const EDGE_CENTER_RATIO = 0.5;
const EDGE_STEP_NEAR_SOURCE = 0.3;
const EDGE_STEP_NEAR_TARGET = 0.7;
const EDGE_STEP_NEAREST_SOURCE = 0.15;
const EDGE_STEP_NEAREST_TARGET = 0.85;
export const EDGE_STEP_POSITIONS = [
  EDGE_CENTER_RATIO,
  EDGE_STEP_NEAR_SOURCE,
  EDGE_STEP_NEAR_TARGET,
  EDGE_STEP_NEAREST_SOURCE,
  EDGE_STEP_NEAREST_TARGET
];
export const EDGE_ANCHOR_SPREAD_START = 0.2;
export const EDGE_ANCHOR_SPREAD_END = 0.8;

export const EDGE_CROSSING_PENALTY = 10000;
export const EDGE_OVERLAP_PENALTY = 4;
export const EDGE_BEND_PENALTY = 24;
export const EDGE_LANE_SPACING = 24;
export const EDGE_OBSTACLE_MARGIN = 8;
const EDGE_SAME_SIDE_LANE_COUNT = 10;
export const EDGE_SAME_SIDE_OFFSETS = Array.from(
  {length: EDGE_SAME_SIDE_LANE_COUNT},
  (_lane, laneIndex) => (laneIndex + 1) * EDGE_LANE_SPACING
);

export const ARROW_MARKER_SIZE = 16;
export const ARROW_MARKER_COLOR = 'var(--ring-icon-secondary-color)';
export const SELECTED_ARROW_MARKER_COLOR = 'var(--ring-main-color)';

export const FIT_VIEW_PADDING = 0.15;
export const OPENING_VIEWPORT_MIN_ZOOM = 0.7;
export const OPENING_VIEWPORT_SIDE_PADDING = 32;
export const CANVAS_MIN_ZOOM = 0.2;
export const CANVAS_MAX_ZOOM = 2;
