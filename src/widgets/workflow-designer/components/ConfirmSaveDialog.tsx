import Button from '@jetbrains/ring-ui-built/components/button/button';
import Dialog from '@jetbrains/ring-ui-built/components/dialog/dialog';
import {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import Panel from '@jetbrains/ring-ui-built/components/panel/panel';

import {MESSAGES} from '../constants/messages.constants';
import type {SaveSummary} from '../models/save.model';

interface ConfirmSaveDialogProps {
  summary: SaveSummary;
  saving: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const formatDelta = (from: number, to: number) => {
  const delta = to - from;
  const sign = delta >= 0 ? '+' : '';
  return `${from} → ${to} (${sign}${delta})`;
};

export const ConfirmSaveDialog = ({summary, saving, onConfirm, onCancel}: ConfirmSaveDialogProps) => (
  <Dialog show label={MESSAGES.confirmTitle} onCloseAttempt={onCancel} trapFocus autoFocusFirst>
    <Header>{MESSAGES.confirmTitle}</Header>
    <Content>
      <p>{MESSAGES.confirmLead(summary.issueId)}</p>
      <dl className="save-summary">
        <dt>{MESSAGES.confirmSize}</dt>
        <dd>{formatDelta(summary.storedLength, summary.nextLength)}</dd>
        <dt>{MESSAGES.confirmContent}</dt>
        <dd>{`${summary.flowCount} ${MESSAGES.flowsTitle.toLowerCase()} · ${summary.transitionCount} ${MESSAGES.transitions}`}</dd>
      </dl>
    </Content>
    <Panel>
      <Button primary loader={saving} onClick={onConfirm}>
        {MESSAGES.confirmAccept}
      </Button>
      <Button disabled={saving} onClick={onCancel}>
        {MESSAGES.confirmCancel}
      </Button>
    </Panel>
  </Dialog>
);
