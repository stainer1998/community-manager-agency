// Muestra de las piezas propias; sirve para revisar cambios en stage.mjs
export const altText = 'Catálogo de piezas: servidor, monitor, notebook, disco externo, router y celular.';
export const style = 'iso';

export async function build({ C, mat, box, disk, laptop, router, phone, monitor, server }) {
  box([2.4, 0.05, 0.9], [0, -0.05, 0], mat(C.wall));
  server([-0.88, -0.1], { on: 3, ry: 0.2 });
  monitor([-0.35, -0.18], { screen: C.accent2 });
  laptop([0.15, 0.12], { screen: C.accent });
  disk([0.46, 0], { on: true });
  router([0.72, 0], { on: true });
  phone([1, 0.1], { scale: 1.6, screen: C.accent });
}
