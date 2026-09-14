import Button from '@jetbrains/ring-ui-built/components/button/button';
import {useState} from 'react';

import {MESSAGES} from '../../constants/messages.constants';
import {useFlowSelection} from '../../hooks/useFlowSelection';
import type {WorkflowConfig} from '../../models/workflow-config.model';
import {useWorkflowConfigStore} from '../../stores/workflow-config.store';
import {CreateFlowDialog} from './components/CreateFlowDialog';
import {FlowEditor} from './components/FlowEditor';
import {FlowSelectorTabs} from './components/FlowSelectorTabs';

interface FlowsConfigProps {
  config: WorkflowConfig;
  projectStateNames: string[];
}

export const FlowsConfig = ({config, projectStateNames}: FlowsConfigProps) => {
  const {selectedFlowName, selectFlow} = useFlowSelection(config);
  const addFlow = useWorkflowConfigStore(state => state.addFlow);
  const removeFlow = useWorkflowConfigStore(state => state.removeFlow);
  const [isCreateFlowDialogOpen, setIsCreateFlowDialogOpen] = useState(false);

  const openCreateFlowDialog = () => setIsCreateFlowDialogOpen(true);

  const createFlow = (flowName: string) => {
    addFlow(flowName);
    selectFlow(flowName);
    setIsCreateFlowDialogOpen(false);
  };

  return (
    <section className="designer-section">
      {selectedFlowName === null ? (
        <div className="flow-empty">
          <p className="widget__hint">{MESSAGES.emptyFlows}</p>
          <Button primary onClick={openCreateFlowDialog}>
            {MESSAGES.createFlow}
          </Button>
        </div>
      ) : (
        <>
          <FlowSelectorTabs
            config={config}
            selectedFlowName={selectedFlowName}
            onFlowSelect={selectFlow}
            onFlowCreateRequest={openCreateFlowDialog}
            onFlowRemove={removeFlow}
          />
          <FlowEditor
            key={selectedFlowName}
            flowName={selectedFlowName}
            transitions={config.flows[selectedFlowName]}
            flowDesigner={config.designer[selectedFlowName]}
            projectStateNames={projectStateNames}
          />
        </>
      )}

      {isCreateFlowDialogOpen && (
        <CreateFlowDialog
          existingFlowNames={Object.keys(config.flows)}
          onCreate={createFlow}
          onCancel={() => setIsCreateFlowDialogOpen(false)}
        />
      )}
    </section>
  );
};
