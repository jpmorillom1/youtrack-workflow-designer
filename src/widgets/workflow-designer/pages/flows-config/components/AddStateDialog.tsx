import Button from '@jetbrains/ring-ui-built/components/button/button';
import Dialog from '@jetbrains/ring-ui-built/components/dialog/dialog';
import {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import Panel from '@jetbrains/ring-ui-built/components/panel/panel';
import Select, {type SelectItem} from '@jetbrains/ring-ui-built/components/select/select';
import {useState} from 'react';

import {MESSAGES} from '../../../constants/messages.constants';
import {includesEquivalentName} from '../../../utils/name.utils';

interface AddStateDialogProps {
  flowStateNames: string[];
  projectStateNames: string[];
  onAdd: (stateName: string) => void;
  onCancel: () => void;
}

const toStateSelectItem = (stateName: string): SelectItem => ({key: stateName, label: stateName});

export const AddStateDialog = ({flowStateNames, projectStateNames, onAdd, onCancel}: AddStateDialogProps) => {
  const [stateName, setStateName] = useState('');

  const trimmedStateName = stateName.trim();
  const isStateNameTaken = includesEquivalentName(flowStateNames, trimmedStateName);
  const availableStateItems = projectStateNames
    .filter(projectStateName => !includesEquivalentName(flowStateNames, projectStateName))
    .map(toStateSelectItem);

  return (
    <Dialog show label={MESSAGES.addState} onCloseAttempt={onCancel} trapFocus autoFocusFirst>
      <Header>{MESSAGES.addState}</Header>
      <Content>
        <Select
          filter
          label={MESSAGES.stateNamePlaceholder}
          selectedLabel={MESSAGES.stateNameLabel}
          data={availableStateItems}
          selected={trimmedStateName === '' ? null : toStateSelectItem(trimmedStateName)}
          notFoundMessage={MESSAGES.noStatesFound}
          add={{label: MESSAGES.addCustomState}}
          error={isStateNameTaken ? MESSAGES.stateNameTaken : null}
          onChange={(selectedItem: SelectItem | null) => setStateName(selectedItem ? String(selectedItem.key) : '')}
          onAdd={setStateName}
        />
      </Content>
      <Panel>
        <Button primary disabled={trimmedStateName === '' || isStateNameTaken} onClick={() => onAdd(trimmedStateName)}>
          {MESSAGES.addStateAccept}
        </Button>
        <Button onClick={onCancel}>{MESSAGES.cancel}</Button>
      </Panel>
    </Dialog>
  );
};
