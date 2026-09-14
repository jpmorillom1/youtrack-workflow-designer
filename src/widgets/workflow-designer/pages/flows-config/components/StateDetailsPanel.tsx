import Button from '@jetbrains/ring-ui-built/components/button/button';
import Tag, {TagType} from '@jetbrains/ring-ui-built/components/tag/tag';

import {SidePanel} from '../../../components/SidePanel';
import {MESSAGES} from '../../../constants/messages.constants';
import type {Transition} from '../../../models/workflow-config.model';
import {confirmAction} from '../../../utils/confirm.utils';
import {isEquivalentName} from '../../../utils/name.utils';

interface StateDetailsPanelProps {
  stateName: string;
  transitions: Transition[];
  isInitial: boolean;
  isInProjectBundle: boolean;
  onInitialStateSet: () => void;
  onRemove: () => void;
  onClose: () => void;
}

export const StateDetailsPanel = ({
  stateName,
  transitions,
  isInitial,
  isInProjectBundle,
  onInitialStateSet,
  onRemove,
  onClose
}: StateDetailsPanelProps) => {
  const incomingTransitionCount = transitions.filter(transition => isEquivalentName(transition.to, stateName)).length;
  const outgoingTransitionCount = transitions.filter(transition => isEquivalentName(transition.from, stateName)).length;
  const connectedTransitionCount = transitions.filter(
    transition => isEquivalentName(transition.from, stateName) || isEquivalentName(transition.to, stateName)
  ).length;

  const confirmStateRemoval = async () => {
    const isConfirmed = await confirmAction({
      text: MESSAGES.removeStateConfirm(stateName),
      description: MESSAGES.removeStateDescription(connectedTransitionCount),
      confirmLabel: MESSAGES.remove,
      rejectLabel: MESSAGES.cancel
    });
    if (isConfirmed) {
      onRemove();
    }
  };

  return (
    <SidePanel label={MESSAGES.statePanelLabel} title={<span>{stateName}</span>} onClose={onClose}>
      {isInitial && <Tag tagType={TagType.SUCCESS}>{MESSAGES.initialState}</Tag>}

      <dl className="state-details__counts">
        <dt>{MESSAGES.stateIncomingCount}</dt>
        <dd>{incomingTransitionCount}</dd>
        <dt>{MESSAGES.stateOutgoingCount}</dt>
        <dd>{outgoingTransitionCount}</dd>
      </dl>

      {!isInProjectBundle && <p className="side-panel__notice">{MESSAGES.stateNotInBundle}</p>}

      <div className="side-panel__actions">
        <Button disabled={isInitial} onClick={onInitialStateSet}>
          {MESSAGES.setInitialState}
        </Button>
        <Button danger onClick={confirmStateRemoval}>
          {MESSAGES.removeState}
        </Button>
      </div>
    </SidePanel>
  );
};
