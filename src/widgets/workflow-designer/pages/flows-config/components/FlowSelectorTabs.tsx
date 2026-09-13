import {Tab, Tabs} from '@jetbrains/ring-ui-built/components/tabs/tabs';

import {MESSAGES} from '../../../constants/messages.constants';
import type {WorkflowConfig} from '../../../models/workflow-config.model';
import {countStateNames} from '../../../utils/workflow-config.utils';

interface FlowSelectorTabsProps {
  config: WorkflowConfig;
  selectedFlowName: string;
  onFlowSelect: (flowName: string) => void;
}

export const FlowSelectorTabs = ({config, selectedFlowName, onFlowSelect}: FlowSelectorTabsProps) => {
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
      <span className="flow-selector__meta">
        {MESSAGES.flowSummary(countStateNames(selectedTransitions, selectedFlowDesigner), selectedTransitions.length)}
        {initialStateName && MESSAGES.initialStateSummary(initialStateName)}
      </span>
    </div>
  );
};
