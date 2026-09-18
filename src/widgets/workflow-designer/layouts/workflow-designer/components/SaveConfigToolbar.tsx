import Button from '@jetbrains/ring-ui-built/components/button/button';

import {ErrorMessageList} from '../../../components/ErrorMessageList';
import {MESSAGES} from '../../../constants/messages.constants';
import type {SaveConfigResult} from '../../../models/workflow-config-save.model';

interface SaveConfigToolbarProps {
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  hasStaleRevision: boolean;
  saveErrors: string[];
  saveResult: SaveConfigResult | null;
  onSave: () => void;
}

export const SaveConfigToolbar = ({
  isSaving,
  hasUnsavedChanges,
  hasStaleRevision,
  saveErrors,
  saveResult,
  onSave
}: SaveConfigToolbarProps) => (
  <div className="save-bar">
    <div className="action-bar">
      <Button primary loader={isSaving} disabled={!hasUnsavedChanges || isSaving} onClick={onSave}>
        {isSaving ? MESSAGES.saving : MESSAGES.save}
      </Button>

      {hasUnsavedChanges && <span className="action-bar__pending-changes">{MESSAGES.unsavedChanges}</span>}

      {saveResult && (
        <span className="action-bar__success">
          {MESSAGES.savedSummary(saveResult.savedLength, saveResult.transitionCount)}
        </span>
      )}
    </div>

    {hasStaleRevision && <p className="action-bar__stale-revision">{MESSAGES.conflictPending}</p>}

    <ErrorMessageList title={MESSAGES.saveErrors} errorMessages={saveErrors} />
  </div>
);
