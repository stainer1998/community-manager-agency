export const altText = 'Tres pasos de arriba abajo. Uno: crea la llave con frase de paso. Dos: cópiala al servidor y prueba que entras. Tres, resaltado en verde: recién ahí apaga la contraseña con PasswordAuthentication no y recarga SSH. Al pie: deja una sesión abierta mientras pruebas.';

export const style = 'plano';

export function build({ title, text, card, icon, arrow, label }) {
  title('SSH: primero entra, después apaga');

  card(56, 158, 1088, 112, { icon: 'key', title: '1. Crea la llave', sub: 'con frase de paso' });
  card(56, 302, 1088, 112, { icon: 'server', title: '2. Cópiala al servidor y prueba que entras', sub: 'ssh-copy-id, y entra con la llave' });
  card(56, 446, 1088, 112, { icon: 'lock', title: '3. Recién ahí apaga la contraseña', sub: 'PasswordAuthentication no  +  recarga SSH', on: true });

  arrow(600, 270, 600, 300);
  arrow(600, 414, 600, 444);

  text('Deja una sesión abierta mientras pruebas', 600, 608, { size: 24, color: '#8b949e', anchor: 'middle' });
}
