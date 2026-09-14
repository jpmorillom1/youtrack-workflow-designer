import Select, {type SelectItem} from '@jetbrains/ring-ui-built/components/select/select';

import {MESSAGES} from '../../../constants/messages.constants';
import type {IssueTypeRow} from '../../../models/workflow-config.model';
import {useWorkflowConfigStore} from '../../../stores/workflow-config.store';

interface IssueTypeFlowSelectProps {
  issueTypeRow: IssueTypeRow;
  flowNames: string[];
}

const UNMAPPED_FLOW_ITEM: SelectItem = {key: '', label: MESSAGES.unmappedIssueType};

const toFlowSelectItem = (flowName: string): SelectItem => ({key: flowName, label: flowName});

const toSelectedFlowName = (selectedItem: SelectItem | null): string | null =>
  selectedItem && selectedItem.key !== UNMAPPED_FLOW_ITEM.key ? String(selectedItem.key) : null;

export const IssueTypeFlowSelect = ({issueTypeRow, flowNames}: IssueTypeFlowSelectProps) => {
  const setIssueTypeFlow = useWorkflowConfigStore(state => state.setIssueTypeFlow);
  const {issueType, flowName} = issueTypeRow;

  const selectableFlowNames = flowName === null || flowNames.includes(flowName) ? flowNames : [...flowNames, flowName];

  return (
    <Select
      data={[UNMAPPED_FLOW_ITEM, ...selectableFlowNames.map(toFlowSelectItem)]}
      selected={flowName === null ? UNMAPPED_FLOW_ITEM : toFlowSelectItem(flowName)}
      onChange={(selectedItem: SelectItem | null) => setIssueTypeFlow(issueType, toSelectedFlowName(selectedItem))}
    />
  );
};
