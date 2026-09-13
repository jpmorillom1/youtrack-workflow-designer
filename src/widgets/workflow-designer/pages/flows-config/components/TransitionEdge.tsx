import {BaseEdge, type EdgeProps, useInternalNode} from '@xyflow/react';

import type {StateFlowNode, TransitionFlowEdge} from '../../../models/flow-graph.model';
import {buildRoutedEdgePath} from '../../../utils/edge-routing.utils';
import {toMeasuredStateRectangle} from '../../../utils/flow-graph.utils';
import {TransitionEdgeLabel} from './TransitionEdgeLabel';

export const TransitionEdge = ({source, target, data, selected = false, markerEnd}: EdgeProps<TransitionFlowEdge>) => {
  const sourceNode = useInternalNode<StateFlowNode>(source);
  const targetNode = useInternalNode<StateFlowNode>(target);

  if (!sourceNode || !targetNode || !data) {
    return null;
  }

  const {path, labelX, labelY} = buildRoutedEdgePath(
    toMeasuredStateRectangle(sourceNode),
    toMeasuredStateRectangle(targetNode),
    data.routing
  );

  return (
    <>
      <BaseEdge
        className={selected ? 'transition-edge transition-edge--selected' : 'transition-edge'}
        path={path}
        markerEnd={markerEnd}
      />
      <TransitionEdgeLabel route={data.route} isSelected={selected} labelX={labelX} labelY={labelY} />
    </>
  );
};
