export const altText = 'Maqueta isométrica de un árbol de Navidad hecho con bloques verdes apilados en pirámide, con un cable del que cuelgan luces blancas y azules en cada nivel y una estrella azul en la punta. Al pie, a modo de regalos, un router y un notebook con pantalla verde encendida.';

export const style = 'iso';
export const camera = { view: 'tres-cuartos' };

export async function build({ C, mat, emissive, box, router, laptop }) {
  const floor = mat('#38414d'), green = mat('#1f8a72');
  box([1.5, 0.05, 0.9], [0, -0.05, 0], floor);

  // Árbol: cajas verdes apiladas en pirámide
  const tiers = [
    [0.5, 0.22, 0.5, 0.0],
    [0.4, 0.2, 0.4, 0.22],
    [0.3, 0.18, 0.3, 0.42],
    [0.2, 0.16, 0.2, 0.6],
  ];
  for (const [w, h, d, y] of tiers) box([w, h, d], [0, y, 0], green);
  // Estrella arriba
  box([0.06, 0.1, 0.06], [0, 0.76, 0], emissive(C.accent2, 2.2), { ry: Math.PI / 4 });

  // Guirnalda: un cable por nivel con sus luces
  const wire = mat('#14181f');
  tiers.forEach(([w, h, d, y], t) => {
    const cy = y + h * 0.45;
    box([w, 0.012, 0.012], [0, cy, d / 2 + 0.006], wire);
    const n = 5 - t;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      box([0.035, 0.045, 0.035], [x, cy - 0.035, d / 2 + 0.022], emissive((i + t) % 2 ? C.accent2 : '#e6edf3', 2.4));
    }
  });

  // Regalos al pie: router y notebook
  router([0.5, 0.2], { on: true });
  laptop([-0.52, 0.2], { screen: C.accent });
}
