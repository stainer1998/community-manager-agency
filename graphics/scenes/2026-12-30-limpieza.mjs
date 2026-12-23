export const altText = 'Comparación en dos filas. Con polvo: el ventilador gira, el disipador está tapado y el calor no sale. Limpio: el ventilador gira, el disipador está libre y el calor sale.';

export const style = 'plano';

export function build({ title, label, card, arrow }) {
  title('El polvo no deja salir el calor');

  const row = (y, on, name, middle, end) => {
    label(name, 56, y - 18, { on });
    card(56, y, 300, 130, { icon: 'propeller', title: 'Ventilador', sub: 'gira', on });
    card(446, y, 310, 130, { icon: on ? 'wind' : 'cloud', title: 'Disipador', sub: middle, on });
    card(846, y, 298, 130, { icon: 'flame', title: 'El calor', sub: end, on });
    const color = on ? '#2dd4a7' : '#6b7480';
    arrow(356, y + 65, 442, y + 65, { color });
    arrow(756, y + 65, 842, y + 65, { color, dashed: !on });
  };

  row(218, false, 'Con polvo', 'tapado', 'no sale');
  row(450, true, 'Limpio', 'libre', 'sale');
}
