import {Background, Controls, type EdgeMouseHandler, MiniMap, type OnInit, ReactFlow} from '@xyflow/react';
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
import type {StateFlowNode, TransitionFlowEdge, TransitionRoute} from '../../../models/flow-graph.model';
import type {FlowDesigner} from '../../../models/workflow-config.model';
import {computeOpeningViewport} from '../../../utils/flow-viewport.utils';
import {StateNode} from './StateNode';
import {TransitionEdge} from './TransitionEdge';

const NODE_TYPES = {[STATE_NODE_TYPE]: StateNode};
const EDGE_TYPES = {[TRANSITION_EDGE_TYPE]: TransitionEdge};
const FIT_VIEW_OPTIONS = {padding: FIT_VIEW_PADDING};

interface FlowCanvasProps {
  flowName: string;
  routes: TransitionRoute[];
  flowDesigner: FlowDesigner;
  selectedRouteId: string | null;
  onRouteSelect: (route: TransitionRoute) => void;
  onSelectionClear: () => void;
}

export const FlowCanvas = ({
  flowName,
  routes,
  flowDesigner,
  selectedRouteId,
  onRouteSelect,
  onSelectionClear
}: FlowCanvasProps) => {
  const {nodes, edges, initialStateName, onNodesChange, onNodeDragStop} = useFlowCanvas(
    flowName,
    routes,
    flowDesigner,
    selectedRouteId
  );
  const canvasContainerRef = useRef<HTMLElement>(null);

  const applyOpeningViewport = useCallback<OnInit<StateFlowNode, TransitionFlowEdge>>(
    reactFlowInstance => {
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
    },
    [initialStateName]
  );

  const selectClickedEdgeRoute = useCallback<EdgeMouseHandler<TransitionFlowEdge>>(
    (_event, clickedEdge) => {
      if (clickedEdge.data) {
        onRouteSelect(clickedEdge.data.route);
      }
    },
    [onRouteSelect]
  );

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
          onEdgeClick={selectClickedEdgeRoute}
          onPaneClick={onSelectionClear}
          nodesConnectable={false}
          edgesReconnectable={false}
          deleteKeyCode={null}
          minZoom={CANVAS_MIN_ZOOM}
          maxZoom={CANVAS_MAX_ZOOM}
        >
          <Background />
          <Controls showInteractive={false} fitViewOptions={FIT_VIEW_OPTIONS} />
          <MiniMap pannable zoomable />
        </ReactFlow>
      </section>
    </TransitionRouteSelectionContext.Provider>
  );
};
