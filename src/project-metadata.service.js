const constants = require('./workflow-config.constants');
const values = require('./value.utils');

function collectBundleValueNames(projectField) {
  const valueNames = [];
  if (!projectField || !projectField.values || typeof projectField.values.forEach !== 'function') {
    return valueNames;
  }
  projectField.values.forEach(bundleValue => {
    if (bundleValue && values.isNonEmptyString(bundleValue.name) && !bundleValue.isArchived) {
      valueNames.push(bundleValue.name);
    }
  });
  return valueNames;
}

function findStateField(project) {
  return (
    project.fields.find(
      projectField =>
        typeof projectField.typeName === 'string' && projectField.typeName.startsWith(constants.STATE_FIELD_TYPE_PREFIX)
    ) || null
  );
}

function findIssueTypeField(project) {
  for (const candidateFieldName of constants.ISSUE_TYPE_FIELD_NAMES) {
    const issueTypeField = project.fields.find(projectField => projectField.name === candidateFieldName);
    if (issueTypeField) {
      return issueTypeField;
    }
  }
  return null;
}

function collectRolesInUse(config) {
  const roleNames = new Set(config.superRoles);

  Object.keys(config.flows).forEach(flowName => {
    config.flows[flowName].forEach(transition => {
      transition.roles.forEach(roleName => roleNames.add(roleName));
    });
  });

  return [...roleNames].sort();
}

function readProjectMetadata(project, config) {
  return {
    states: collectBundleValueNames(findStateField(project)),
    issueTypes: collectBundleValueNames(findIssueTypeField(project)),
    rolesInUse: collectRolesInUse(config)
  };
}

exports.readProjectMetadata = readProjectMetadata;
