export const altText = 'Dos planos de la misma casa. Con el router en una esquina, la señal no llega al estudio ni a la cocina. Con el router al centro, llega a las cuatro habitaciones.';

export const style = 'plano';

export function build({ title, label, device, badge, house }) {
  title('Pon el router al centro de la casa');
  const [y, w, h] = [198, 518, 396];
  const rooms = [['Dormitorio', 'device-mobile', 0, 0], ['Estudio', 'device-desktop', 1, 0], ['Living', 'device-tv', 0, 1], ['Cocina', 'device-tablet', 1, 1]];

  label('En una esquina', 56, 174);
  const router = { x: 112, y: y + h - 56 };
  const left = house(56, y, w, h, { waves: { ...router, r: 366 } });
  for (const [name, icon, c, r] of rooms) {
    const room = left(c, r);
    device(icon, room.x + (c === 0 && r === 1 ? 45 : 0), room.y - 18, { label: name, on: c === 0 });
  }
  badge('router', router.x, router.y);

  label('Al centro', 626, 174, { on: true });
  const mid = { x: 626 + w / 2, y: y + h / 2 };
  const right = house(626, y, w, h, { waves: { ...mid, r: 366 } });
  for (const [name, icon, c, r] of rooms) {
    const room = right(c, r);
    device(icon, room.x + (c ? 25 : -25), room.y + (r ? 5 : -30), { label: name });
  }
  badge('router', mid.x, mid.y);
}
