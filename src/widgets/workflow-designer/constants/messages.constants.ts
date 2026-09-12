export const MESSAGES = {
  loading: 'Cargando la configuración de flujos…',
  notFound: 'No se encontró el issue de configuración',
  notFoundHint: (summary: string) =>
    `Crea un issue con el resumen "${summary}" y un campo de texto "Flow Config". Es el mismo issue que leen los workflow rules.`,
  loadError: 'No se pudo cargar la configuración',
  flowsTitle: 'Flujos de estado',
  emptyFlows: 'La configuración no tiene flujos definidos todavía.',
  states: 'estados',
  transitions: 'transiciones',
  initialState: 'inicial',
  save: 'Guardar',
  saving: 'Guardando…',
  confirmTitle: 'Confirmar cambios',
  confirmLead: (issueId: string) => `Se va a sobrescribir el campo "Flow Config" del issue ${issueId}.`,
  confirmSize: 'Tamaño del JSON',
  confirmContent: 'Contenido',
  confirmAccept: 'Guardar cambios',
  confirmCancel: 'Cancelar',
  saveConflict:
    'Alguien modificó el issue mientras editabas. Se recargó la versión actual; revisa los cambios y vuelve a guardar.',
  saveErrors: 'No se pudo guardar',
  saved: 'Configuración guardada',
  savedDetail: (chars: number, transitions: number) => `${chars} caracteres · ${transitions} transiciones`,
  serverWarnings: 'Advertencias',
  truncated: (sent: number, stored: number) =>
    `YouTrack truncó el contenido: se enviaron ${sent} caracteres y el campo guardó ${stored}. El campo "Flow Config" es de tipo string; hay que convertirlo a text.`
} as const;
