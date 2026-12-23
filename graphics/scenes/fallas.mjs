// Escena mala a propósito: `npm test` comprueba que el control previo detecte cada falla
export const altText = 'Prueba de fallas';
export const style = 'iso';
export const camera = { view: 'frontal' };

export async function build({ C, mat, box, disk, laptop, router, server, phone }) {
  box([2, 0.05, 1], [0, 0.6, 0], mat(C.wall));
  laptop([-0.5, 0.63, 0]); // altura mal calculada: se corrige sola
  router([-0.3, 0]); // choca con el notebook
  disk([1.02, 0]); // sobresale
  box([0.5, 0.5, 0.03], [0.4, 0.65, 0.2], mat(C.wall));
  server([0.4, 0]); // tapado por el muro
  phone([3, 0]); // sin apoyo
}
