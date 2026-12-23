export const altText = 'Primer plano de un servidor doméstico con tres luces verdes y una bahía apagada, junto a un disco externo encendido.';

export const style = 'iso';
export const camera = { view: 'tres-cuartos' };

export async function build({ C, mat, box, server, disk, laptop, focus }) {
  box([1.4, 0.05, 0.7], [0, -0.05, 0], mat('#38414d'));

  const nas = server([0, 0], { on: 3 });
  const usb = disk([0.25, 0.03], { on: true });
  laptop([-0.45, 0], { screen: C.accent }); // contexto, puede quedar cortado
  focus(nas, usb);
}
