exports.MESSAGES = {
  configIssueNotFound: configIssueSummary => `No se encontró el issue con summary "${configIssueSummary}"`,
  revisionConflict: 'El issue cambió mientras se editaba',
  invalidConfig: 'La configuración tiene errores',
  bootstrapFailed: error => `Error al cargar la configuración: ${String(error)}`,
  saveFailed: error => `Error al guardar la configuración: ${String(error)}`,
  normalizeFailed: error => `Error al normalizar la configuración: ${String(error)}`,
  duplicateConfigIssues: (matchCount, configIssueSummary, configIssueId) =>
    `Hay ${matchCount} issues con summary "${configIssueSummary}". Se está usando ${configIssueId}, ` +
    'el mismo que tomarían los workflow rules, pero conviene dejar solo uno.',
  invalidStoredJson: (fieldName, issueId, error) =>
    `El campo "${fieldName}" del issue ${issueId} no contiene JSON válido: ${String(error)}`,
  transitionLabel: (flowName, transitionNumber) => `flujo "${flowName}", transición ${transitionNumber}`,
  transitionEndpointsRequired: transitionLabel => `${transitionLabel}: origen y destino son obligatorios`,
  transitionNameRequired: transitionLabel => `${transitionLabel}: falta el nombre (el workflow rule lo necesita)`,
  transitionIdRequired: transitionLabel => `${transitionLabel}: falta el identificador`,
  transitionIdDuplicated: (transitionLabel, transitionId) =>
    `${transitionLabel}: identificador duplicado "${transitionId}"`,
  issueTypeFlowMissing: (issueTypeName, flowName) =>
    `el tipo "${issueTypeName}" apunta al flujo inexistente "${flowName}"`
};
