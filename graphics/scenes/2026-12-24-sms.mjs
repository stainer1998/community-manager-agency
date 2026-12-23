export const altText = 'Comparación en dos lados. A la izquierda, un sobre con un mensaje de "problema con tu despacho" y un enlace anulado, todo apagado en gris: no lo abras. A la derecha, un teléfono rotulado "app o sitio oficial" con una flecha verde hacia la tarjeta "Tu pedido, en reparto": ahí revisas tú.';

export const style = 'plano';

export function build({ title, label, text, device, card, zone, arrow }) {
  title('No abras el enlace del SMS');

  // Mal: SMS con enlace tachado
  label('El SMS del paquete', 56, 184);
  zone(56, 208, 500, 402, {});
  device('mail-exclamation', 306, 310, { label: 'SMS sospechoso', on: false, size: 120 });
  text('"Problema con tu despacho"', 306, 440, { size: 24, color: '#8b949e', anchor: 'middle' });
  const [lx, ly, lw, lh] = [116, 470, 380, 62];
  card(lx, ly, lw, lh, { icon: 'link-off', title: 'paga-tu-envio.xyz', on: false });

  label('No lo abras', 196, 600, {});

  // Bien: app o sitio oficial
  label('Tú entras a revisar', 644, 184, { on: true });
  device('device-mobile', 760, 320, { label: 'App o sitio oficial', on: true, size: 120 });
  card(900, 268, 244, 112, { icon: 'package', title: 'Tu pedido', sub: 'En reparto', on: true });
  arrow(830, 324, 896, 324, { color: '#2dd4a7' });
  text('Entra tú, no desde el mensaje', 894, 470, { size: 24, color: '#2dd4a7', anchor: 'middle' });
}
