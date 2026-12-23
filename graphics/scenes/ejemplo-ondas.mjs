export const altText = 'Maqueta de una casa con el router sobre una repisa baja al centro; anillos verdes de señal en el piso llegan hasta un notebook y un celular.';

export const style = 'iso';
export const camera = { view: 'picado' };

export async function build({ C, mat, box, router, laptop, phone, waves }) {
  const wall = mat('#5b6776');
  box([2, 0.05, 1.4], [0, -0.05, 0], mat('#38414d'));
  box([2, 0.4, 0.04], [0, 0, -0.68], wall);
  box([0.04, 0.4, 1.4], [-0.98, 0, 0], wall);
  box([0.34, 0.12, 0.26], [0, 0, 0], mat('#2b3440'));

  router([0, 0], { on: true });
  laptop([-0.6, 0.25], { screen: C.accent, ry: 0.5 });
  phone([0.65, -0.25], { screen: C.accent, scale: 1.9 });
  waves([0, 0], { r: 1, area: [-0.96, 1, -0.66, 0.7] });
}
