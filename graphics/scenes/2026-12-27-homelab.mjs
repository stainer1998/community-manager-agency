export const altText = 'Un notebook encendido sobre una mesa, haciendo de servidor doméstico, junto a un router y un teléfono conectados.';

export const style = 'iso';
export const camera = { view: 'tres-cuartos' };

export async function build({ C, mat, box, laptop, router, phone, cable }) {
  box([1.8, 0.05, 0.8], [0, -0.05, 0], mat('#5b6776'));
  const pc = laptop([0, 0.05], { screen: C.accent, scale: 1.6 });
  const rt = router([-0.55, -0.05], { on: true, scale: 1.2 });
  const ph = phone([0.5, 0.1], { screen: C.accent2, scale: 1.6 });
  cable(pc, rt, { color: '#8ea2ff', r: 0.008 });
  cable(pc, ph, { color: '#8ea2ff', r: 0.008 });
}
