import Button from '@jetbrains/ring-ui-built/components/button/button';
import Dialog from '@jetbrains/ring-ui-built/components/dialog/dialog';
import {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import Panel from '@jetbrains/ring-ui-built/components/panel/panel';

import {MESSAGES} from '../../../constants/messages.constants';

interface SaveConflictDialogProps {
  configIssueId: string;
  onDiscardChanges: () => void;
  onCancel: () => void;
}

export const SaveConflictDialog = ({configIssueId, onDiscardChanges, onCancel}: SaveConflictDialogProps) => (
  <Dialog show label={MESSAGES.conflictTitle} onCloseAttempt={onCancel} trapFocus autoFocusFirst>
    <Header>{MESSAGES.conflictTitle}</Header>
    <Content>
      <p>{MESSAGES.conflictLead(configIssueId)}</p>
      <p>{MESSAGES.conflictDescription}</p>
    </Content>
    <Panel>
      <Button primary onClick={onCancel}>
        {MESSAGES.cancel}
      </Button>
      <Button danger onClick={onDiscardChanges}>
        {MESSAGES.conflictDiscardAndReload}
      </Button>
    </Panel>
  </Dialog>
);
