import Button from '@jetbrains/ring-ui-built/components/button/button';
import Input, {Size as InputSize} from '@jetbrains/ring-ui-built/components/input/input';
import Tag, {TagType} from '@jetbrains/ring-ui-built/components/tag/tag';

import {RolesSelect} from '../../../components/RolesSelect';
import {MESSAGES} from '../../../constants/messages.constants';
import type {TransitionEffectStatus} from '../../../models/flow-graph.model';
import type {Transition, TransitionPatch} from '../../../models/workflow-config.model';
import {confirmAction} from '../../../utils/confirm.utils';

interface TransitionEditorProps {
  transition: Transition;
  evaluationOrder: number;
  effectStatus: TransitionEffectStatus | null;
  availableRoleNames: string[];
  shouldFocusName: boolean;
  onChange: (transitionPatch: TransitionPatch) => void;
  onMakeEffective: () => void;
  onRemove: () => void;
}

export const TransitionEditor = ({
  transition,
  evaluationOrder,
  effectStatus,
  availableRoleNames,
  shouldFocusName,
  onChange,
  onMakeEffective,
  onRemove
}: TransitionEditorProps) => {
  const isNameMissing = transition.name.trim() === '';

  const confirmTransitionRemoval = async () => {
    const isConfirmed = await confirmAction({
      text: MESSAGES.removeTransitionConfirm(isNameMissing ? MESSAGES.unnamedTransition : transition.name),
      confirmLabel: MESSAGES.remove,
      rejectLabel: MESSAGES.cancel
    });
    if (isConfirmed) {
      onRemove();
    }
  };

  return (
    <li className="route-item">
      <div className="route-item__header">
        <span className="route-item__position">{evaluationOrder}</span>
        {effectStatus === 'effective' && <Tag tagType={TagType.SUCCESS}>{MESSAGES.effectiveTransition}</Tag>}
        {effectStatus === 'shadowed' && <Tag tagType={TagType.WARNING}>{MESSAGES.shadowedTransition}</Tag>}
      </div>

      <Input
        label={MESSAGES.transitionNameLabel}
        size={InputSize.FULL}
        value={transition.name}
        error={isNameMissing ? MESSAGES.transitionNameRequired : null}
        autoFocus={shouldFocusName}
        onChange={event => onChange({name: event.target.value})}
      />

      <div className="route-item__field">
        <span className="route-item__field-label">{MESSAGES.rolesLabel}</span>
        <RolesSelect
          selectedRoleNames={transition.roles}
          availableRoleNames={availableRoleNames}
          emptyLabel={MESSAGES.anyUser}
          onChange={roles => onChange({roles})}
        />
      </div>

      <div className="route-item__actions">
        {effectStatus === 'shadowed' && (
          <Button inline onClick={onMakeEffective}>
            {MESSAGES.makeTransitionEffective}
          </Button>
        )}
        <Button inline danger onClick={confirmTransitionRemoval}>
          {MESSAGES.remove}
        </Button>
      </div>
    </li>
  );
};
