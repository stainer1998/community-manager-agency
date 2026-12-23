export const altText = 'Las teclas Win y V abren el historial del portapapeles: una lista de copias recientes (un correo, un enlace, un teléfono y un texto), con la primera fijada, y la nota de que hay 21 más.';

export const style = 'plano';

export function build({ title, label, text, card, arrow }) {
  title('Win + V guarda tus copias');

  label('Pulsa', 223, 260, { anchor: 'middle' });
  card(70, 290, 130, 120, { title: 'Win' });
  text('+', 223, 366, { size: 44, anchor: 'middle' });
  card(246, 290, 130, 120, { title: '  V' });
  arrow(394, 350, 446, 350);

  label('Historial', 470, 180, { on: true });
  [['pin', 'usuario@correo.com'], ['clipboard', 'https://docs...'], ['clipboard', '+56 9 1234 5678'], ['clipboard', 'Último texto copiado']]
    .forEach(([icon, value], i) => card(470, 204 + i * 88, 674, 74, { icon, title: value, on: i === 0 }));
  text('...y 21 más', 807, 594, { size: 24, anchor: 'middle', color: '#8b949e' });
}
