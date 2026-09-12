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
  initialState: 'inicial'
} as const;
