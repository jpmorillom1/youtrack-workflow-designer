export const MESSAGES = {
  registeringHost: 'Conectando con YouTrack…',
  hostUnavailable: 'No se pudo conectar con YouTrack',
  hostMissingInContext: 'El host de YouTrack no está disponible: falta YouTrackHostProvider.',
  routeSelectionMissingInContext: 'La selección de rutas no está disponible: falta TransitionRouteSelectionContext.',
  loading: 'Cargando la configuración de flujos…',
  notFound: 'No se encontró el issue de configuración',
  notFoundHint: (summary: string) =>
    `Crea un issue con el resumen "${summary}" y un campo de texto "Flow Config". Es el mismo issue que leen los workflow rules.`,
  loadError: 'No se pudo cargar la configuración',
  configWarnings: 'Advertencias de la configuración',
  flowsTitle: 'Flujos de estado',
  flows: 'flujos',
  emptyFlows: 'La configuración no tiene flujos definidos todavía.',
  transitions: 'transiciones',
  initialState: 'inicial',
  flowSummary: (stateCount: number, transitionCount: number) =>
    `${stateCount} estados · ${transitionCount} transiciones`,
  initialStateSummary: (initialStateName: string) => ` · inicial: ${initialStateName}`,
  flowCanvasLabel: (flowName: string) => `Diagrama del flujo ${flowName}`,
  unnamedTransition: 'Sin nombre',
  showRouteDetails: 'Ver las transiciones de esta arista',
  routePanelLabel: 'Detalle de transiciones',
  closeRoutePanel: 'Cerrar detalle',
  routeTransitionCount: (count: number) => (count === 1 ? '1 transición' : `${count} transiciones`),
  onlyFirstTransitionApplies:
    'YouTrack solo evalúa la primera transición de este par origen → destino; los roles de las demás no tienen efecto.',
  effectiveTransition: 'efectiva',
  shadowedTransition: 'sin efecto',
  anyUser: 'Cualquier usuario',
  unsavedChanges: 'Cambios sin guardar',
  save: 'Guardar',
  saving: 'Guardando…',
  confirmTitle: 'Confirmar cambios',
  confirmLead: (configIssueId: string) => `Se va a sobrescribir el campo "Flow Config" del issue ${configIssueId}.`,
  confirmSize: 'Tamaño del JSON (estimado)',
  confirmContent: 'Contenido',
  confirmAccept: 'Guardar cambios',
  confirmCancel: 'Cancelar',
  saveConflict:
    'Alguien modificó el issue mientras editabas. Se recargó la versión actual; revisa los cambios y vuelve a guardar.',
  saveErrors: 'No se pudo guardar',
  saved: 'Configuración guardada',
  savedDetail: (characterCount: number, transitionCount: number) =>
    `${characterCount} caracteres · ${transitionCount} transiciones`,
  truncated: (sentCharacters: number, storedCharacters: number) =>
    `YouTrack truncó el contenido: se enviaron ${sentCharacters} caracteres y el campo guardó ${storedCharacters}. El campo "Flow Config" es de tipo string; hay que convertirlo a text.`
} as const;
