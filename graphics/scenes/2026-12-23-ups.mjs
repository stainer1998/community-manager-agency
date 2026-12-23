export const altText = 'Primer plano de un servidor doméstico de cuatro bahías con un cable azul que va por su costado desde la parte trasera hasta una UPS con su indicador de batería encendido.';

export const style = 'iso';
export const camera = { view: 'tres-cuartos' };

export async function build({ C, mat, emissive, box, server, focus }) {
  box([1.2, 0.05, 0.7], [0, -0.05, 0], mat('#38414d'));

  const nas = server([-0.22, 0], { on: 3 });

  // UPS armada con cajas: cuerpo, indicador de batería y botón
  const ups = box([0.3, 0.19, 0.24], [0.24, 0, 0], mat('#9aa5b3'), { see: true });
  box([0.16, 0.07, 0.006], [0.21, 0.08, 0.124], mat('#0b0e13'));
  for (let i = 0; i < 4; i++) box([0.026, 0.044, 0.004], [0.156 + i * 0.036, 0.093, 0.129], emissive(C.accent, 2.2));
  box([0.03, 0.03, 0.008], [0.35, 0.1, 0.124], mat('#2a313b'), { radius: 0.004 });

  // Cable USB: sale del costado de la UPS y dobla dos veces hasta la parte trasera del servidor
  const usb = emissive(C.accent2, 1);
  box([0.146, 0.016, 0.016], [0.017, 0.07, 0.05], usb);
  box([0.016, 0.016, 0.205], [-0.056, 0.07, -0.0445], usb);
  box([0.094, 0.016, 0.016], [-0.095, 0.07, -0.147], usb);

  focus(nas, ups);
}
