import {
  Background,
  type Connection,
  Controls,
  type EdgeMouseHandler,
  type NodeMouseHandler,
  type OnInit,
  ReactFlow
} from '@xyflow/react';
import {useCallback, useRef} from 'react';

import {
  CANVAS_MAX_ZOOM,
  CANVAS_MIN_ZOOM,
  FIT_VIEW_PADDING,
  STATE_NODE_TYPE,
  TRANSITION_EDGE_TYPE
} from '../../../constants/flow-canvas.constants';
import {MESSAGES} from '../../../constants/messages.constants';
import {TransitionRouteSelectionContext} from '../../../contexts/TransitionRouteSelectionContext';
import {useFlowCanvas} from '../../../hooks/useFlowCanvas';
import type {FlowCanvasGraph, StateFlowNode, TransitionFlowEdge} from '../../../models/flow-graph.model';
import type {StatePosition} from '../../../models/workflow-config.model';
import {computeOpeningViewport} from '../../../utils/flow-viewport.utils';
import {FlowCanvasToolbar} from './FlowCanvasToolbar';
import {StateNode} from './StateNode';
import {TransitionEdge} from './TransitionEdge';

const NODE_TYPES = {[STATE_NODE_TYPE]: StateNode};
const EDGE_TYPES = {[TRANSITION_EDGE_TYPE]: TransitionEdge};
const FIT_VIEW_OPTIONS = {padding: FIT_VIEW_PADDING};

const isDistinctStateConnection = (connection: Connection | TransitionFlowEdge) =>
  connection.source !== connection.target;

interface FlowCanvasProps {
  flowGraph: FlowCanvasGraph;
  projectStateNames: string[];
  selectedRouteId: string | null;
  selectedStateName: string | null;
  onRouteSelect: (routeId: string) => void;
  onStateSelect: (stateName: string) => void;
  onSelectionClear: () => void;
  onTransitionCreate: (from: string, to: string) => void;
  onStateAdd: (stateName: string, position: StatePosition) => void;
}

export const FlowCanvas = ({
  flowGraph,
  projectStateNames,
  selectedRouteId,
  selectedStateName,
  onRouteSelect,
  onStateSelect,
  onSelectionClear,
  onTransitionCreate,
  onStateAdd
}: FlowCanvasProps) => {
  const {nodes, edges, onNodesChange, onNodeDragStop} = useFlowCanvas(flowGraph, selectedRouteId, selectedStateName);
  const canvasContainerRef = useRef<HTMLElement>(null);
  const {flowName, stateNames, initialStateName} = flowGraph;

  const applyOpeningViewport: OnInit<StateFlowNode, TransitionFlowEdge> = reactFlowInstance => {
    const canvasContainer = canvasContainerRef.current;
    if (!canvasContainer) {
      return;
    }
    reactFlowInstance.setViewport(
      computeOpeningViewport(
        reactFlowInstance.getNodes(),
        initialStateName,
        canvasContainer.clientWidth,
        canvasContainer.clientHeight
      )
    );
  };

  const selectClickedEdgeRoute = useCallback<EdgeMouseHandler<TransitionFlowEdge>>(
    (_event, clickedEdge) => onRouteSelect(clickedEdge.id),
    [onRouteSelect]
  );

  const selectClickedState = useCallback<NodeMouseHandler<StateFlowNode>>(
    (_event, clickedNode) => onStateSelect(clickedNode.id),
    [onStateSelect]
  );

  const createConnectedTransition = (connection: Connection) =>
    onTransitionCreate(connection.source, connection.target);

  return (
    <TransitionRouteSelectionContext.Provider value={onRouteSelect}>
      <section ref={canvasContainerRef} className="flow-canvas" aria-label={MESSAGES.flowCanvasLabel(flowName)}>
        <ReactFlow<StateFlowNode, TransitionFlowEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          edgeTypes={EDGE_TYPES}
          onInit={applyOpeningViewport}
          onNodesChange={onNodesChange}
          onNodeDragStop={onNodeDragStop}
          onNodeClick={selectClickedState}
          onEdgeClick={selectClickedEdgeRoute}
          onPaneClick={onSelectionClear}
          onConnect={createConnectedTransition}
          isValidConnection={isDistinctStateConnection}
          edgesReconnectable={false}
          deleteKeyCode={null}
          minZoom={CANVAS_MIN_ZOOM}
          maxZoom={CANVAS_MAX_ZOOM}
        >
          <Background />
          <Controls showInteractive={false} fitViewOptions={FIT_VIEW_OPTIONS} />
          <FlowCanvasToolbar
            flowStateNames={stateNames}
            projectStateNames={projectStateNames}
            onStateAdd={onStateAdd}
          />
        </ReactFlow>
      </section>
    </TransitionRouteSelectionContext.Provider>
  );
};
