import {type OnNodeDrag, useNodesState} from '@xyflow/react';
import {useCallback, useEffect, useMemo} from 'react';

import type {StateFlowNode, StatePositions, TransitionRoute} from '../models/flow-graph.model';
import type {FlowDesigner, StatePosition} from '../models/workflow-config.model';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {computeEdgeRoutings} from '../utils/edge-routing.utils';
import {buildStateNodes, buildTransitionEdges} from '../utils/flow-graph.utils';
import {computeAutoLayout, resolveStatePositions} from '../utils/flow-layout.utils';
import {collectStateNames} from '../utils/workflow-config.utils';

const roundStatePosition = ({x, y}: StatePosition): StatePosition => ({x: Math.round(x), y: Math.round(y)});

export const useFlowCanvas = (
  flowName: string,
  routes: TransitionRoute[],
  flowDesigner: FlowDesigner,
  selectedRouteId: string | null
) => {
  const updateStatePositions = useWorkflowConfigStore(state => state.updateStatePositions);

  const initialStateName = flowDesigner.initial;

  const stateNames = useMemo(() => collectStateNames(routes, flowDesigner), [routes, flowDesigner]);
  const autoLayoutPositions = useMemo(
    () => computeAutoLayout(stateNames, routes, initialStateName),
    [stateNames, routes, initialStateName]
  );
  const statePositions = useMemo(
    () => resolveStatePositions(stateNames, flowDesigner.layout, autoLayoutPositions),
    [stateNames, flowDesigner.layout, autoLayoutPositions]
  );
  const committedStateNodes = useMemo(
    () => buildStateNodes(stateNames, statePositions, initialStateName),
    [stateNames, statePositions, initialStateName]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<StateFlowNode>(committedStateNodes);
  useEffect(() => setNodes(committedStateNodes), [committedStateNodes, setNodes]);

  const edgeRoutings = useMemo(() => computeEdgeRoutings(routes, statePositions), [routes, statePositions]);
  const edges = useMemo(
    () => buildTransitionEdges(routes, selectedRouteId, edgeRoutings),
    [routes, selectedRouteId, edgeRoutings]
  );

  const onNodeDragStop = useCallback<OnNodeDrag<StateFlowNode>>(
    (_event, _draggedNode, draggedNodes) => {
      const nextStatePositions: StatePositions = Object.fromEntries(
        [...nodes, ...draggedNodes].map(node => [node.id, roundStatePosition(node.position)])
      );
      updateStatePositions(flowName, nextStatePositions);
    },
    [nodes, flowName, updateStatePositions]
  );

  return {nodes, edges, initialStateName, onNodesChange, onNodeDragStop};
};
