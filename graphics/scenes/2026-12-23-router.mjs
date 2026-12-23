export const altText = 'Plano de una casa visto desde arriba con cuatro cuartos; el router está al centro, con anillos verdes de señal que llegan parejos a un notebook, un celular y los rincones.';

export const style = 'iso';
export const camera = { view: 'cenital' };

export async function build({ C, mat, box, router, laptop, phone, waves }) {
  const wall = mat('#5b6776');
  box([2.4, 0.05, 1.6], [0, -0.05, 0], mat('#38414d'));
  // muros exteriores
  for (const z of [-0.78, 0.78]) box([2.4, 0.1, 0.04], [0, 0, z], wall);
  for (const x of [-1.18, 1.18]) box([0.04, 0.1, 1.6], [x, 0, 0], wall);
  // muros interiores que dividen cuartos (con huecos de puerta)
  box([0.04, 0.1, 0.5], [0, 0, -0.55], wall);
  box([0.04, 0.1, 0.5], [0, 0, 0.55], wall);
  box([0.9, 0.1, 0.04], [-0.65, 0, 0], wall);
  box([0.9, 0.1, 0.04], [0.65, 0, 0], wall);

  router([0, 0], { on: true, scale: 1.4 });
  laptop([-0.82, 0.48], { screen: C.accent, ry: 0.4 });
  phone([0.85, -0.5], { screen: C.accent, scale: 2.2 });
  waves([0, 0], { r: 1.2, area: [-1.16, 1.16, -0.76, 0.76] });
}
