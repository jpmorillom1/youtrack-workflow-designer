import {FLOW_CONFIG_FIELD_NAME} from './workflow.constants';

const DIRECTION_ARROW = '→';
const BREADCRUMB_SEPARATOR = '›';

export const MESSAGES = {
  registeringHost: 'Conectando con YouTrack…',
  hostUnavailable: 'No se pudo conectar con YouTrack',
  hostMissingInContext: 'El host de YouTrack no está disponible: falta YouTrackHostProvider.',
  routeSelectionMissingInContext: 'La selección de rutas no está disponible: falta TransitionRouteSelectionContext.',
  loading: 'Cargando la configuración de flujos…',
  notFound: 'No se encontró el issue de configuración',
  notFoundHint: (summary: string) =>
    `Crea un issue con el resumen "${summary}" y un campo de texto "${FLOW_CONFIG_FIELD_NAME}". Es el mismo issue que leen los workflow rules.`,
  loadError: 'No se pudo cargar la configuración',
  configWarnings: 'Advertencias de la configuración',
  configWarningsTitle: (warningCount: number) => `Advertencias (${warningCount})`,
  configWarningsHint: 'No bloquean el guardado.',
  loadWarningsTitle: 'Avisos al cargar la configuración',
  warningGroupTitles: {
    'state-not-in-bundle': 'Estados fuera del bundle del proyecto',
    'flow-without-initial': 'Flujos sin estado inicial',
    'unreachable-state': 'Estados inalcanzables desde el inicial',
    'transition-without-roles': 'Transiciones sin roles',
    'unknown-role': 'Roles que no existen en esta instancia'
  },
  warningGroupHints: {
    'state-not-in-bundle':
      'El campo de estado del proyecto no tiene estos valores, así que el rule no podrá aplicarlos aquí.',
    'flow-without-initial': 'Sin estado inicial no se sabe desde dónde empieza el flujo en el diagrama.',
    'unreachable-state': 'Ninguna transición llega a estos estados partiendo del inicial.',
    'transition-without-roles': 'Sin roles, cualquier usuario puede ejecutarlas.',
    'unknown-role': 'Los roles se leen de la instancia; revisa el nombre o el permiso de lectura de roles.'
  },
  warningItemLabel: (flowName: string | null, label: string) =>
    flowName === null ? label : `${flowName} ${BREADCRUMB_SEPARATOR} ${label}`,
  goToWarningTarget: 'Ir al elemento',
  designerTitle: 'Workflow Designer',
  flowsTab: 'Flujos',
  issueTypesTab: 'Tipos de issue',
  superRolesTab: 'Super roles',
  jsonTab: 'JSON',
  emptyFlows: 'La configuración no tiene flujos definidos todavía.',
  initialState: 'inicial',
  directionArrow: DIRECTION_ARROW,
  flowSummary: (stateCount: number, transitionCount: number) =>
    `${stateCount} estados · ${transitionCount} transiciones`,
  initialStateSummary: (initialStateName: string) => ` · inicial: ${initialStateName}`,
  flowCanvasLabel: (flowName: string) => `Diagrama del flujo ${flowName}`,
  emptyFlowHint: 'Este flujo no tiene estados. Agrega el primero para empezar.',
  unnamedTransition: 'Sin nombre',
  showRouteDetails: 'Ver las transiciones de esta arista',
  additionalTransitionCount: (transitionCount: number) => `+${transitionCount}`,
  routePanelLabel: 'Detalle de transiciones',
  statePanelLabel: 'Detalle del estado',
  closePanel: 'Cerrar detalle',
  createFlow: 'Nuevo flujo',
  createFlowAccept: 'Crear flujo',
  flowNameLabel: 'Nombre del flujo',
  flowNameRequired: 'El nombre es obligatorio',
  flowNameTaken: 'Ya existe un flujo con ese nombre',
  removeFlow: 'Eliminar flujo',
  removeFlowConfirm: (flowName: string) => `¿Eliminar el flujo "${flowName}"?`,
  removeFlowDescription: (transitionCount: number) =>
    `Se eliminan sus ${transitionCount} transiciones y el diseño del diagrama. El cambio se aplica al guardar.`,
  flowInUse: (flowName: string, references: string[]) =>
    `No se puede eliminar "${flowName}": lo usan ${references.join(', ')}. Cambia primero ese mapeo.`,
  issueTypeReference: (issueType: string) => `el tipo "${issueType}"`,
  projectOverrideReference: (overrideKey: string) => `el override "${overrideKey}"`,
  dragToConnect: 'Arrastra hasta otro estado para crear una transición',
  addState: 'Agregar estado',
  addStateAccept: 'Agregar',
  stateNameLabel: 'Estado',
  stateNamePlaceholder: 'Elige o escribe un estado',
  stateNameTaken: 'El estado ya está en el flujo',
  addCustomState: (stateName: string) => `Usar "${stateName}"`,
  noStatesFound: 'Sin coincidencias en el bundle del proyecto',
  stateIncomingCount: 'Entradas',
  stateOutgoingCount: 'Salidas',
  stateNotInBundle: 'No está en el bundle de estados del proyecto.',
  setInitialState: 'Marcar como inicial',
  removeState: 'Eliminar estado',
  removeStateConfirm: (stateName: string) => `¿Eliminar el estado "${stateName}"?`,
  removeStateDescription: (transitionCount: number) =>
    transitionCount === 0
      ? 'El estado no tiene transiciones.'
      : `También se eliminan ${transitionCount === 1 ? 'su transición' : `sus ${transitionCount} transiciones`}.`,
  addTransition: 'Agregar transición',
  transitionNameLabel: 'Nombre',
  transitionNameRequired: 'Obligatorio: es el botón que ve el usuario en YouTrack',
  rolesLabel: 'Roles',
  editRoles: 'Editar roles',
  makeTransitionEffective: 'Hacer efectiva',
  removeTransitionConfirm: (transitionName: string) => `¿Eliminar la transición "${transitionName}"?`,
  remove: 'Eliminar',
  cancel: 'Cancelar',
  routeTransitionCount: (transitionCount: number) =>
    transitionCount === 1 ? '1 transición' : `${transitionCount} transiciones`,
  onlyFirstTransitionApplies: `YouTrack solo evalúa la primera transición de este par origen ${DIRECTION_ARROW} destino; los roles de las demás no tienen efecto.`,
  effectiveTransition: 'efectiva',
  shadowedTransition: 'sin efecto',
  anyUser: 'Cualquier usuario',
  issueTypesHint:
    'Cada tipo de issue usa las transiciones de un flujo. La configuración es global: el mapeo vale para todos los proyectos. Un override de "projectOverrides" ("PROYECTO|||Tipo") tiene prioridad y se edita en la pestaña JSON.',
  issueTypeColumn: 'Tipo de issue',
  flowColumn: 'Flujo',
  unmappedIssueType: 'Sin mapear',
  emptyIssueTypes: 'El proyecto no tiene tipos de issue y la configuración no mapea ninguno.',
  issueTypeNotInProject: 'No está en este proyecto',
  unmappedIssueTypeWarning: 'Sin flujo, los issues de este tipo no pueden cambiar de estado',
  issueTypeFlowMissing: (flowName: string) => `El flujo "${flowName}" no existe; bloquea el guardado`,
  superRolesHint:
    'Quien tenga uno de estos roles en el proyecto puede ejecutar cualquier transición, sin importar los roles de cada una.',
  noSuperRoles: 'Ninguno',
  jsonHint:
    'Configuración completa, incluido "projectOverrides". Al aplicar, el servidor la normaliza y la valida; después se guarda con el botón Guardar.',
  jsonEditorLabel: 'Configuración en JSON',
  applyJson: 'Aplicar',
  discardJson: 'Descartar',
  unappliedJsonChanges: 'Cambios sin aplicar',
  invalidJson: (error: string) => `JSON inválido: ${error}`,
  jsonNotObject: 'La configuración debe ser un objeto JSON.',
  jsonApplyErrors: 'No se aplicó el JSON',
  jsonApplied: 'JSON aplicado. Revisa los cambios y guarda.',
  unsavedChanges: 'Cambios sin guardar',
  save: 'Guardar',
  saving: 'Guardando…',
  confirmTitle: 'Confirmar cambios',
  confirmLead: (configIssueId: string) =>
    `Se va a sobrescribir el campo "${FLOW_CONFIG_FIELD_NAME}" del issue ${configIssueId}.`,
  confirmSize: 'Tamaño del JSON (estimado)',
  confirmContent: 'Contenido',
  configContentSummary: (flowCount: number, transitionCount: number) =>
    `${flowCount} flujos · ${transitionCount} transiciones`,
  countDelta: (fromCount: number, toCount: number, signedDelta: string) =>
    `${fromCount} ${DIRECTION_ARROW} ${toCount} (${signedDelta})`,
  confirmAccept: 'Guardar cambios',
  conflictTitle: 'Conflicto al guardar',
  conflictLead: (configIssueId: string) =>
    `El issue ${configIssueId} cambió desde que abriste el designer, así que no se guardó nada.`,
  conflictDescription:
    'Podés descartar tus cambios y traer la versión del servidor, o cancelar y copiar tu configuración desde la pestaña JSON antes de recargar.',
  conflictDiscardAndReload: 'Descartar mis cambios y recargar',
  conflictPending:
    'El issue de configuración cambió desde que abriste el designer: volver a guardar fallará igual. Copia tu JSON antes de recargar.',
  unsavedChangesPrompt: 'Hay cambios sin guardar en el designer.',
  saveErrors: 'No se pudo guardar',
  savedSummary: (characterCount: number, transitionCount: number) =>
    `Configuración guardada · ${characterCount} caracteres · ${transitionCount} transiciones`,
  truncated: (sentCharacters: number, storedCharacters: number) =>
    `YouTrack truncó el contenido: se enviaron ${sentCharacters} caracteres y el campo guardó ${storedCharacters}. El campo "${FLOW_CONFIG_FIELD_NAME}" es de tipo string; hay que convertirlo a text.`
} as const;
