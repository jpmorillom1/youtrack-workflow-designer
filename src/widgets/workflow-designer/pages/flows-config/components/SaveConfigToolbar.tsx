import Button from '@jetbrains/ring-ui-built/components/button/button';

import {MESSAGES} from '../../../constants/messages.constants';
import type {SaveConfigResult} from '../../../models/workflow-config-save.model';

interface SaveConfigToolbarProps {
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  errors: string[];
  saveResult: SaveConfigResult | null;
  onSave: () => void;
}

export const SaveConfigToolbar = ({
  isSaving,
  hasUnsavedChanges,
  errors,
  saveResult,
  onSave
}: SaveConfigToolbarProps) => (
  <div className="save-bar">
    <div className="save-bar__actions">
      <Button primary loader={isSaving} onClick={onSave}>
        {isSaving ? MESSAGES.saving : MESSAGES.save}
      </Button>

      {hasUnsavedChanges && <span className="save-bar__unsaved-changes">{MESSAGES.unsavedChanges}</span>}

      {saveResult && (
        <span className="save-bar__result">
          {`${MESSAGES.saved} · ${MESSAGES.savedDetail(saveResult.savedLength, saveResult.transitionCount)}`}
        </span>
      )}
    </div>

    {errors.length > 0 && (
      <div className="save-bar__errors">
        <p className="save-bar__errors-title">{MESSAGES.saveErrors}</p>
        <ul>
          {errors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);
