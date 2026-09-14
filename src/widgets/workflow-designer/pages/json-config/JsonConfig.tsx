import Button from '@jetbrains/ring-ui-built/components/button/button';
import Input, {Size as InputSize} from '@jetbrains/ring-ui-built/components/input/input';

import {ErrorMessageList} from '../../components/ErrorMessageList';
import {MESSAGES} from '../../constants/messages.constants';
import {useJsonConfigEditor} from '../../hooks/useJsonConfigEditor';
import type {WorkflowConfig} from '../../models/workflow-config.model';

interface JsonConfigProps {
  config: WorkflowConfig;
}

export const JsonConfig = ({config}: JsonConfigProps) => {
  const {
    isApplyingJson,
    jsonApplyErrors,
    isJsonApplied,
    displayedJsonText,
    hasUnappliedJsonChanges,
    applyEditedJson,
    editJson,
    discardEditedJson
  } = useJsonConfigEditor(config);

  return (
    <section className="designer-section json-editor">
      <p className="widget__hint">{MESSAGES.jsonHint}</p>

      <Input
        multiline
        autogrow={false}
        label={MESSAGES.jsonEditorLabel}
        size={InputSize.FULL}
        inputClassName="json-editor__input"
        spellCheck={false}
        disabled={isApplyingJson}
        value={displayedJsonText}
        onChange={event => editJson(event.target.value)}
      />

      <div className="action-bar">
        <Button primary loader={isApplyingJson} disabled={!hasUnappliedJsonChanges} onClick={applyEditedJson}>
          {MESSAGES.applyJson}
        </Button>
        <Button disabled={!hasUnappliedJsonChanges || isApplyingJson} onClick={discardEditedJson}>
          {MESSAGES.discardJson}
        </Button>
        {hasUnappliedJsonChanges && (
          <span className="action-bar__pending-changes">{MESSAGES.unappliedJsonChanges}</span>
        )}
        {isJsonApplied && <span className="action-bar__success">{MESSAGES.jsonApplied}</span>}
      </div>

      <ErrorMessageList title={MESSAGES.jsonApplyErrors} errorMessages={jsonApplyErrors} />
    </section>
  );
};
