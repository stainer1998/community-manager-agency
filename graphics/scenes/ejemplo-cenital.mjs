export const altText = 'Plano de una casa visto desde arriba, con el router al centro; anillos verdes de señal llegan hasta un notebook y un celular en extremos opuestos.';

export const style = 'iso';
export const camera = { view: 'cenital' };

export async function build({ C, mat, box, router, laptop, phone, waves }) {
  const wall = mat('#5b6776');
  box([2.2, 0.05, 1.3], [0, -0.05, 0], mat('#38414d'));
  for (const z of [-0.63, 0.63]) box([2.2, 0.1, 0.04], [0, 0, z], wall);
  for (const x of [-1.08, 1.08]) box([0.04, 0.1, 1.3], [x, 0, 0], wall);
  for (const z of [-0.45, 0.45]) box([0.04, 0.1, 0.36], [-0.4, 0, z], wall); // puerta al medio

  router([0, 0], { on: true, scale: 1.3 });
  laptop([-0.75, 0.2], { screen: C.accent, ry: 0.4 });
  phone([0.75, -0.25], { screen: C.accent, scale: 1.8 });
  waves([0, 0], { r: 1.05, area: [-1.06, 1.06, -0.61, 0.61] });
}
