export const altText = 'Maqueta de dos habitaciones separadas por un muro. En la primera, un notebook apagado con su disco externo sin luz. En la segunda, otro disco igual sigue encendido junto a un servidor con luces verdes.';

export const style = 'iso';

export async function build({ C, mat, box, disk, laptop, server, cable }) {
  const floor = mat('#38414d'), wall = mat('#5b6776'), desk = mat('#2b3440');
  box([2, 0.05, 0.95], [0, -0.05, 0], floor);
  box([2, 0.5, 0.04], [0, 0, -0.455], wall);
  box([0.04, 0.5, 0.95], [-0.98, 0, 0], wall);
  box([0.04, 0.24, 0.91], [0.08, 0, 0.02], wall); // bajo, para no tapar lo de atrás

  // Primera habitación: equipo muerto
  box([0.86, 0.12, 0.55], [-0.45, 0, -0.12], desk);
  const pc = laptop([-0.62, -0.1], { scale: 1.2 });
  const dead = disk([-0.18, -0.08], { scale: 1.2 });
  cable(pc, dead);

  // Segunda habitación: la copia
  box([0.78, 0.12, 0.55], [0.55, 0, -0.12], desk);
  disk([0.34, -0.08], { on: true, scale: 1.2 });
  server([0.68, -0.14], { on: 4, scale: 1.05 });
}
