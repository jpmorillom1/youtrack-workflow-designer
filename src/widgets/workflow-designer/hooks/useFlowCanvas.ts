import {type OnNodeDrag, useNodesState} from '@xyflow/react';
import {useEffect, useMemo} from 'react';

import type {FlowCanvasGraph, StateFlowNode, StatePositions} from '../models/flow-graph.model';
import type {StatePosition} from '../models/workflow-config.model';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {computeEdgeRoutings} from '../utils/edge-routing.utils';
import {buildStateNodes, buildTransitionEdges} from '../utils/flow-graph.utils';

const roundStatePosition = ({x, y}: StatePosition): StatePosition => ({x: Math.round(x), y: Math.round(y)});

export const useFlowCanvas = (
  {flowName, routes, routeEndpoints, stateNames, statePositions, initialStateName}: FlowCanvasGraph,
  selectedRouteId: string | null,
  selectedStateName: string | null
) => {
  const updateStatePositions = useWorkflowConfigStore(state => state.updateStatePositions);

  const committedStateNodes = useMemo(
    () => buildStateNodes(stateNames, statePositions, initialStateName, selectedStateName),
    [stateNames, statePositions, initialStateName, selectedStateName]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<StateFlowNode>(committedStateNodes);
  useEffect(() => setNodes(committedStateNodes), [committedStateNodes, setNodes]);

  const edgeRoutings = useMemo(
    () => computeEdgeRoutings(routeEndpoints, statePositions),
    [routeEndpoints, statePositions]
  );
  const edges = useMemo(
    () => buildTransitionEdges(routes, selectedRouteId, edgeRoutings),
    [routes, selectedRouteId, edgeRoutings]
  );

  const onNodeDragStop: OnNodeDrag<StateFlowNode> = (_event, _draggedNode, draggedNodes) => {
    const nextStatePositions: StatePositions = Object.fromEntries(
      [...nodes, ...draggedNodes].map(node => [node.id, roundStatePosition(node.position)])
    );
    updateStatePositions(flowName, nextStatePositions);
  };

  return {nodes, edges, onNodesChange, onNodeDragStop};
};
