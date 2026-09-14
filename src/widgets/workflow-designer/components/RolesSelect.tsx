import Button from '@jetbrains/ring-ui-built/components/button/button';
import Select, {type SelectItem, Type as SelectType} from '@jetbrains/ring-ui-built/components/select/select';
import Tag from '@jetbrains/ring-ui-built/components/tag/tag';

import {MESSAGES} from '../constants/messages.constants';
import {mergeSortedNames} from '../utils/name.utils';

interface RolesSelectProps {
  selectedRoleNames: string[];
  availableRoleNames: string[];
  emptyLabel: string;
  onChange: (roleNames: string[]) => void;
}

const toRoleSelectItem = (roleName: string): SelectItem => ({key: roleName, label: roleName});

export const RolesSelect = ({selectedRoleNames, availableRoleNames, emptyLabel, onChange}: RolesSelectProps) => {
  const roleSelectItems = mergeSortedNames(availableRoleNames, selectedRoleNames).map(toRoleSelectItem);

  return (
    <div className="roles-select">
      <div className="roles-select__tags">
        {selectedRoleNames.length === 0 ? (
          <span className="roles-select__empty">{emptyLabel}</span>
        ) : (
          selectedRoleNames.map(roleName => (
            <Tag
              key={roleName}
              onRemove={() => onChange(selectedRoleNames.filter(selectedRoleName => selectedRoleName !== roleName))}
            >
              {roleName}
            </Tag>
          ))
        )}
      </div>

      <Select
        multiple
        filter
        type={SelectType.CUSTOM}
        data={roleSelectItems}
        selected={selectedRoleNames.map(toRoleSelectItem)}
        onChange={selectedItems => onChange(selectedItems.map(selectedItem => String(selectedItem.key)))}
        customAnchor={({wrapperProps, buttonProps, popup}) => (
          <span {...wrapperProps}>
            <Button {...buttonProps} inline>
              {MESSAGES.editRoles}
            </Button>
            {popup}
          </span>
        )}
      />
    </div>
  );
};
