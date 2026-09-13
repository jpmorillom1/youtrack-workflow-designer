import {MESSAGES} from '../../../constants/messages.constants';
import {useFlowSelection} from '../../../hooks/useFlowSelection';
import type {WorkflowConfig} from '../../../models/workflow-config.model';
import {FlowCanvas} from './FlowCanvas';
import {FlowSelectorTabs} from './FlowSelectorTabs';
import {TransitionRoutePanel} from './TransitionRoutePanel';

interface FlowWorkspaceProps {
  config: WorkflowConfig;
}

export const FlowWorkspace = ({config}: FlowWorkspaceProps) => {
  const {selectedFlowName, selectedFlowRoutes, selectedRoute, selectFlow, selectRoute, clearSelectedRoute} =
    useFlowSelection(config);

  if (selectedFlowName === null) {
    return <p className="widget__hint">{MESSAGES.emptyFlows}</p>;
  }

  return (
    <>
      <FlowSelectorTabs config={config} selectedFlowName={selectedFlowName} onFlowSelect={selectFlow} />
      <div className="flow-workspace">
        <FlowCanvas
          key={selectedFlowName}
          flowName={selectedFlowName}
          routes={selectedFlowRoutes}
          flowDesigner={config.designer[selectedFlowName]}
          selectedRouteId={selectedRoute?.id ?? null}
          onRouteSelect={selectRoute}
          onSelectionClear={clearSelectedRoute}
        />
        {selectedRoute && <TransitionRoutePanel route={selectedRoute} onClose={clearSelectedRoute} />}
      </div>
    </>
  );
};
