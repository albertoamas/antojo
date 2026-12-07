// La ficha del plato tiene su propia barra de acciones; las presentaciones van a pantalla completa
export const muestraBarraInferior = (ruta) => !ruta.startsWith('/plato/') && !ruta.startsWith('/pitch')
