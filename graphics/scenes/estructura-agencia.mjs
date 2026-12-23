// Diagrama de la agencia; actualizarlo si cambian los agentes o el flujo.
export const style = 'plano';
export const altText = 'Estructura de la agencia: un orquestador conectado a Buffer y a tu aprobación coordina cinco agentes en orden (perfiles, nicho, métricas, estrategia y redactor). Tras el redactor, un diseñador por post entrega tarjeta, 2D plana o 3D isométrica en varios encuadres.';

export function build({ title, label, device, card, zone, arrow }) {
  title('Cómo se organiza la agencia');

  card(56, 140, 260, 90, { icon: 'database', title: 'Buffer', sub: 'marca de IA' });
  card(430, 140, 340, 90, { icon: 'terminal-2', title: 'Orquestador', sub: 'Sonnet 5.6', on: true });
  card(874, 140, 270, 90, { icon: 'user-check', title: 'Apruebas', sub: 'plan y posts' });
  arrow(316, 170, 430, 170);
  arrow(430, 200, 316, 200);
  arrow(770, 185, 874, 185);
  arrow(600, 230, 600, 262);

  zone(56, 262, 1088, 154, { label: 'Agentes, en orden' });
  [['Perfiles', 'Haiku 5.5'], ['Nicho', 'Haiku 5.5'], ['Métricas', 'Haiku 5.5'], ['Estrategia', 'Sonnet 5.6'], ['Redactor', 'Sonnet 5.6']].forEach(([name, model], i) => {
    const x = 72 + i * 218;
    card(x, 316, 184, 84, { title: name, sub: model });
    if (i) arrow(x - 34, 358, x, 358);
  });

  card(814, 450, 330, 90, { icon: 'palette', title: 'Diseñador', sub: 'Opus · máx. 5 min', on: true });
  arrow(1036, 400, 1036, 450);
  arrow(814, 495, 746, 495);
  label('En paralelo', 814, 574);
  label('Adjuntas tú el PNG', 814, 604);

  zone(56, 430, 690, 180, { label: 'Una imagen por post' });
  [['terminal-2', 'Tarjeta'], ['vector-triangle', '2D plana'], ['cube', '3D, varios encuadres']].forEach(([id, name], i) =>
    device(id, 171 + i * 230, 520, { label: name }));
}
