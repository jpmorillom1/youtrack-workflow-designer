import {RolesSelect} from '../../components/RolesSelect';
import {MESSAGES} from '../../constants/messages.constants';
import {useWorkflowConfigStore} from '../../stores/workflow-config.store';

interface SuperRolesConfigProps {
  superRoles: string[];
}

export const SuperRolesConfig = ({superRoles}: SuperRolesConfigProps) => {
  const availableRoleNames = useWorkflowConfigStore(state => state.roleNames);
  const setSuperRoles = useWorkflowConfigStore(state => state.setSuperRoles);

  return (
    <section className="designer-section">
      <p className="widget__hint">{MESSAGES.superRolesHint}</p>
      <RolesSelect
        selectedRoleNames={superRoles}
        availableRoleNames={availableRoleNames}
        emptyLabel={MESSAGES.noSuperRoles}
        onChange={setSuperRoles}
      />
    </section>
  );
};
