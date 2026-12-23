// Escena mala a propósito, para `npm test`
export const altText = 'Prueba de fallas';
export const style = 'plano';

export function build({ text, card, icon }) {
  text('Uno', 100, 200);
  text('Dos', 110, 205);
  text('Afuera', 1150, 300);
  card(100, 400, 200, 90, { icon: 'router', title: 'Un nombre demasiado largo' });
  icon('no-existe', 700, 400);
}
