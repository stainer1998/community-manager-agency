export const altText = 'Un edificio, que representa la IP, con tres departamentos: 443 web, 22 SSH y 3389 escritorio remoto. Desde internet entra una flecha al 443. Al 3389 solo se llega por una línea punteada verde que pasa por una VPN.';

export const style = 'plano';

const C_accent = '#2dd4a7';

export function build({ title, label, text, icon, badge, arrow, house }) {
  title('El puerto es el número del depto.');

  const [hx, y, w, h] = [420, 182, 724, 420];
  const building = house(hx, y, w, h, { cols: 1, rows: 3 });

  // Etiqueta del edificio como la IP
  label('IP = edificio', hx + 24, y + 36, { on: true });

  const doors = [
    ['443', 'web', 'world'],
    ['22', 'SSH', 'terminal-2'],
    ['3389', 'escritorio remoto', 'device-desktop'],
  ];
  const centers = [];
  doors.forEach(([port, svc, ic], r) => {
    const room = building(0, r);
    centers.push(room);
    icon(ic, room.x - 70, room.y, { size: 56 });
    text(port, room.x + 6, room.y - 4, { size: 40, mono: true, color: C_accent });
    text(svc, room.x + 6, room.y + 30, { size: 22, color: '#8b949e' });
  });

  // A internet solo el 443
  badge('world', 150, centers[0].y + 20, { r: 52 });
  label('Internet', 98, centers[0].y + 112);
  arrow(206, centers[0].y + 20, hx - 6, centers[0].y + 20);

  // 3389: solo por VPN
  badge('lock', 150, centers[2].y, { r: 44 });
  label('VPN', 130, centers[2].y + 70, { on: true });
  arrow(195, centers[2].y, hx - 6, centers[2].y, { dashed: true, color: '#2dd4a7' });
}
