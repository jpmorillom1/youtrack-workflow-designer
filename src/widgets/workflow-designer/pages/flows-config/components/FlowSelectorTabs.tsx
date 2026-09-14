import Button from '@jetbrains/ring-ui-built/components/button/button';
import {Tab, Tabs} from '@jetbrains/ring-ui-built/components/tabs/tabs';

import {MESSAGES} from '../../../constants/messages.constants';
import type {WorkflowConfig} from '../../../models/workflow-config.model';
import {countStateNames} from '../../../utils/workflow-config.utils';
import {RemoveFlowButton} from './RemoveFlowButton';

interface FlowSelectorTabsProps {
  config: WorkflowConfig;
  selectedFlowName: string;
  onFlowSelect: (flowName: string) => void;
  onFlowCreateRequest: () => void;
  onFlowRemove: (flowName: string) => void;
}

export const FlowSelectorTabs = ({
  config,
  selectedFlowName,
  onFlowSelect,
  onFlowCreateRequest,
  onFlowRemove
}: FlowSelectorTabsProps) => {
  const selectedTransitions = config.flows[selectedFlowName];
  const selectedFlowDesigner = config.designer[selectedFlowName];
  const initialStateName = selectedFlowDesigner?.initial;

  return (
    <div className="flow-selector">
      <Tabs selected={selectedFlowName} onSelect={onFlowSelect}>
        {Object.keys(config.flows).map(flowName => (
          <Tab key={flowName} id={flowName} title={flowName} />
        ))}
      </Tabs>
      <div className="flow-selector__toolbar">
        <span className="flow-selector__meta">
          {MESSAGES.flowSummary(countStateNames(selectedTransitions, selectedFlowDesigner), selectedTransitions.length)}
          {initialStateName && MESSAGES.initialStateSummary(initialStateName)}
        </span>
        <Button inline onClick={onFlowCreateRequest}>
          {MESSAGES.createFlow}
        </Button>
        <RemoveFlowButton key={selectedFlowName} config={config} flowName={selectedFlowName} onRemove={onFlowRemove} />
      </div>
    </div>
  );
};
