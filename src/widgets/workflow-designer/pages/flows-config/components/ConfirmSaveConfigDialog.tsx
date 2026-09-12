import Button from '@jetbrains/ring-ui-built/components/button/button';
import Dialog from '@jetbrains/ring-ui-built/components/dialog/dialog';
import {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import Panel from '@jetbrains/ring-ui-built/components/panel/panel';

import {MESSAGES} from '../../../constants/messages.constants';
import type {PendingSaveSummary} from '../../../models/workflow-config-save.model';
import {formatCountDelta} from '../../../utils/number.utils';

interface ConfirmSaveConfigDialogProps {
  summary: PendingSaveSummary;
  isSaving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmSaveConfigDialog = ({summary, isSaving, onConfirm, onCancel}: ConfirmSaveConfigDialogProps) => (
  <Dialog show label={MESSAGES.confirmTitle} onCloseAttempt={onCancel} trapFocus autoFocusFirst>
    <Header>{MESSAGES.confirmTitle}</Header>
    <Content>
      <p>{MESSAGES.confirmLead(summary.configIssueId)}</p>
      <dl className="save-summary">
        <dt>{MESSAGES.confirmSize}</dt>
        <dd>{formatCountDelta(summary.storedConfigLength, summary.projectedConfigLength)}</dd>
        <dt>{MESSAGES.confirmContent}</dt>
        <dd>{`${summary.flowCount} ${MESSAGES.flows} · ${summary.transitionCount} ${MESSAGES.transitions}`}</dd>
      </dl>
    </Content>
    <Panel>
      <Button primary loader={isSaving} onClick={onConfirm}>
        {MESSAGES.confirmAccept}
      </Button>
      <Button disabled={isSaving} onClick={onCancel}>
        {MESSAGES.confirmCancel}
      </Button>
    </Panel>
  </Dialog>
);
