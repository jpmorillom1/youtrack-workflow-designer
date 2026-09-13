import {Position} from '@xyflow/react';

import {EDGE_LANE_SPACING, EDGE_OBSTACLE_MARGIN} from '../constants/flow-canvas.constants';
import type {PathPoint, PathSegment, StateRectangle} from '../models/flow-graph.model';
import {halve} from './number.utils';

const PATH_COORDINATE_PATTERN = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
const COORDINATES_PER_POINT = 2;
const AXIS_ALIGNMENT_TOLERANCE = 0.5;

export const getRectangleCenter = (rectangle: StateRectangle): PathPoint => ({
  x: rectangle.x + halve(rectangle.width),
  y: rectangle.y + halve(rectangle.height)
});

export const getSidePoint = (rectangle: StateRectangle, side: Position, sideRatio: number): PathPoint => {
  switch (side) {
    case Position.Left:
      return {x: rectangle.x, y: rectangle.y + rectangle.height * sideRatio};
    case Position.Right:
      return {x: rectangle.x + rectangle.width, y: rectangle.y + rectangle.height * sideRatio};
    case Position.Top:
      return {x: rectangle.x + rectangle.width * sideRatio, y: rectangle.y};
    default:
      return {x: rectangle.x + rectangle.width * sideRatio, y: rectangle.y + rectangle.height};
  }
};

export const parsePathPoints = (path: string): PathPoint[] => {
  const pathCoordinates = (path.match(PATH_COORDINATE_PATTERN) ?? []).map(Number);
  const pathPoints: PathPoint[] = [];
  for (
    let coordinateIndex = 0;
    coordinateIndex + 1 < pathCoordinates.length;
    coordinateIndex += COORDINATES_PER_POINT
  ) {
    pathPoints.push({x: pathCoordinates[coordinateIndex], y: pathCoordinates[coordinateIndex + 1]});
  }
  return pathPoints;
};

export const toPathSegments = (pathPoints: PathPoint[]): PathSegment[] =>
  pathPoints.slice(1).map((end, pointIndex) => ({start: pathPoints[pointIndex], end}));

export const getPathSegmentsLength = (segments: PathSegment[]): number =>
  segments.reduce((totalLength, {start, end}) => totalLength + Math.hypot(end.x - start.x, end.y - start.y), 0);

const segmentIntersectsRectangle = ({start, end}: PathSegment, rectangle: StateRectangle, margin: number): boolean => {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const clippingBoundaries = [
    [-deltaX, start.x - (rectangle.x - margin)],
    [deltaX, rectangle.x + rectangle.width + margin - start.x],
    [-deltaY, start.y - (rectangle.y - margin)],
    [deltaY, rectangle.y + rectangle.height + margin - start.y]
  ];

  let entryRatio = 0;
  let exitRatio = 1;
  for (const [direction, distance] of clippingBoundaries) {
    if (direction === 0 && distance < 0) {
      return false;
    }
    if (direction < 0) {
      entryRatio = Math.max(entryRatio, distance / direction);
    } else if (direction > 0) {
      exitRatio = Math.min(exitRatio, distance / direction);
    }
  }
  return entryRatio < exitRatio;
};

export const countCrossedRectangles = (
  segments: PathSegment[],
  rectangles: StateRectangle[],
  margin = EDGE_OBSTACLE_MARGIN
): number =>
  rectangles.filter(rectangle => segments.some(segment => segmentIntersectsRectangle(segment, rectangle, margin)))
    .length;

const isHorizontalSegment = ({start, end}: PathSegment): boolean =>
  Math.abs(start.y - end.y) < AXIS_ALIGNMENT_TOLERANCE;

const isVerticalSegment = ({start, end}: PathSegment): boolean => Math.abs(start.x - end.x) < AXIS_ALIGNMENT_TOLERANCE;

const getRangeOverlapLength = (firstStart: number, firstEnd: number, secondStart: number, secondEnd: number): number =>
  Math.max(
    0,
    Math.min(Math.max(firstStart, firstEnd), Math.max(secondStart, secondEnd)) -
      Math.max(Math.min(firstStart, firstEnd), Math.min(secondStart, secondEnd))
  );

const getParallelOverlapLength = (segment: PathSegment, placedSegment: PathSegment): number => {
  if (
    isHorizontalSegment(segment) &&
    isHorizontalSegment(placedSegment) &&
    Math.abs(segment.start.y - placedSegment.start.y) < EDGE_LANE_SPACING
  ) {
    return getRangeOverlapLength(segment.start.x, segment.end.x, placedSegment.start.x, placedSegment.end.x);
  }
  if (
    isVerticalSegment(segment) &&
    isVerticalSegment(placedSegment) &&
    Math.abs(segment.start.x - placedSegment.start.x) < EDGE_LANE_SPACING
  ) {
    return getRangeOverlapLength(segment.start.y, segment.end.y, placedSegment.start.y, placedSegment.end.y);
  }
  return 0;
};

export const getOverlapLength = (segments: PathSegment[], placedSegments: PathSegment[]): number =>
  segments.reduce(
    (totalLength, segment) =>
      totalLength +
      placedSegments.reduce(
        (segmentOverlapLength, placedSegment) =>
          segmentOverlapLength + getParallelOverlapLength(segment, placedSegment),
        0
      ),
    0
  );
