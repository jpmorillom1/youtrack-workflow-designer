import Button from '@jetbrains/ring-ui-built/components/button/button';
import {useState} from 'react';

import {MESSAGES} from '../../../constants/messages.constants';
import type {WorkflowConfig} from '../../../models/workflow-config.model';
import {confirmAction} from '../../../utils/confirm.utils';
import {findFlowReferences} from '../../../utils/flow-edit.utils';

interface RemoveFlowButtonProps {
  config: WorkflowConfig;
  flowName: string;
  onRemove: (flowName: string) => void;
}

export const RemoveFlowButton = ({config, flowName, onRemove}: RemoveFlowButtonProps) => {
  const [removalBlockedMessage, setRemovalBlockedMessage] = useState<string | null>(null);

  const requestFlowRemoval = async () => {
    const {issueTypes, projectOverrideKeys} = findFlowReferences(config, flowName);
    const flowReferenceDescriptions = [
      ...issueTypes.map(MESSAGES.issueTypeReference),
      ...projectOverrideKeys.map(MESSAGES.projectOverrideReference)
    ];
    if (flowReferenceDescriptions.length > 0) {
      setRemovalBlockedMessage(MESSAGES.flowInUse(flowName, flowReferenceDescriptions));
      return;
    }

    setRemovalBlockedMessage(null);
    const isConfirmed = await confirmAction({
      text: MESSAGES.removeFlowConfirm(flowName),
      description: MESSAGES.removeFlowDescription(config.flows[flowName]?.length ?? 0),
      confirmLabel: MESSAGES.remove,
      rejectLabel: MESSAGES.cancel
    });
    if (isConfirmed) {
      onRemove(flowName);
    }
  };

  return (
    <>
      <Button inline danger onClick={requestFlowRemoval}>
        {MESSAGES.removeFlow}
      </Button>
      {removalBlockedMessage && <p className="flow-selector__blocked">{removalBlockedMessage}</p>}
    </>
  );
};
