import Button from '@jetbrains/ring-ui-built/components/button/button';

import {MESSAGES} from '../constants/messages.constants';
import type {SaveResult} from '../models/save.model';

interface SaveBarProps {
  saving: boolean;
  errors: string[];
  result: SaveResult | null;
  onSave: () => void;
}

export const SaveBar = ({saving, errors, result, onSave}: SaveBarProps) => (
  <div className="save-bar">
    <Button primary loader={saving} onClick={onSave}>
      {saving ? MESSAGES.saving : MESSAGES.save}
    </Button>

    {result && (
      <span className="save-bar__result">
        {`${MESSAGES.saved} · ${MESSAGES.savedDetail(result.savedLength, result.transitionCount)}`}
      </span>
    )}

    {errors.length > 0 && (
      <ul className="save-bar__errors">
        {errors.map(error => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    )}
  </div>
);
