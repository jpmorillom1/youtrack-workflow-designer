import Button from '@jetbrains/ring-ui-built/components/button/button';
import {Panel, useStoreApi} from '@xyflow/react';
import {useState} from 'react';

import {MESSAGES} from '../../../constants/messages.constants';
import type {StatePosition} from '../../../models/workflow-config.model';
import {computeViewportCenterStatePosition} from '../../../utils/flow-viewport.utils';
import {AddStateDialog} from './AddStateDialog';

interface FlowCanvasToolbarProps {
  flowStateNames: string[];
  projectStateNames: string[];
  onStateAdd: (stateName: string, position: StatePosition) => void;
}

export const FlowCanvasToolbar = ({flowStateNames, projectStateNames, onStateAdd}: FlowCanvasToolbarProps) => {
  const reactFlowStore = useStoreApi();
  const [isAddStateDialogOpen, setIsAddStateDialogOpen] = useState(false);

  const addStateAtViewportCenter = (stateName: string) => {
    const {width, height, transform} = reactFlowStore.getState();
    onStateAdd(stateName, computeViewportCenterStatePosition(width, height, transform));
    setIsAddStateDialogOpen(false);
  };

  return (
    <Panel position="top-left" className="flow-canvas-toolbar">
      <Button onClick={() => setIsAddStateDialogOpen(true)}>{MESSAGES.addState}</Button>
      {flowStateNames.length === 0 && <span className="flow-canvas-toolbar__hint">{MESSAGES.emptyFlowHint}</span>}

      {isAddStateDialogOpen && (
        <AddStateDialog
          flowStateNames={flowStateNames}
          projectStateNames={projectStateNames}
          onAdd={addStateAtViewportCenter}
          onCancel={() => setIsAddStateDialogOpen(false)}
        />
      )}
    </Panel>
  );
};
