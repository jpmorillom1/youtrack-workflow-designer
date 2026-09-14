import Button from '@jetbrains/ring-ui-built/components/button/button';
import Dialog from '@jetbrains/ring-ui-built/components/dialog/dialog';
import Input, {Size as InputSize} from '@jetbrains/ring-ui-built/components/input/input';
import {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import Panel from '@jetbrains/ring-ui-built/components/panel/panel';
import {type KeyboardEvent, useState} from 'react';

import {MESSAGES} from '../../../constants/messages.constants';
import {includesEquivalentName} from '../../../utils/name.utils';

interface CreateFlowDialogProps {
  existingFlowNames: string[];
  onCreate: (flowName: string) => void;
  onCancel: () => void;
}

export const CreateFlowDialog = ({existingFlowNames, onCreate, onCancel}: CreateFlowDialogProps) => {
  const [flowName, setFlowName] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const trimmedFlowName = flowName.trim();
  const isFlowNameTaken = includesEquivalentName(existingFlowNames, trimmedFlowName);
  const resolveFlowNameError = (): string | null => {
    if (trimmedFlowName === '') {
      return MESSAGES.flowNameRequired;
    }
    return isFlowNameTaken ? MESSAGES.flowNameTaken : null;
  };
  const flowNameError = resolveFlowNameError();

  const submitFlowName = () => {
    setHasSubmitted(true);
    if (flowNameError === null) {
      onCreate(trimmedFlowName);
    }
  };

  const submitFlowNameOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      submitFlowName();
    }
  };

  return (
    <Dialog show label={MESSAGES.createFlow} onCloseAttempt={onCancel} trapFocus autoFocusFirst>
      <Header>{MESSAGES.createFlow}</Header>
      <Content>
        <Input
          label={MESSAGES.flowNameLabel}
          size={InputSize.FULL}
          value={flowName}
          error={hasSubmitted || isFlowNameTaken ? flowNameError : null}
          onChange={event => setFlowName(event.target.value)}
          onKeyDown={submitFlowNameOnEnter}
        />
      </Content>
      <Panel>
        <Button primary onClick={submitFlowName}>
          {MESSAGES.createFlowAccept}
        </Button>
        <Button onClick={onCancel}>{MESSAGES.cancel}</Button>
      </Panel>
    </Dialog>
  );
};
