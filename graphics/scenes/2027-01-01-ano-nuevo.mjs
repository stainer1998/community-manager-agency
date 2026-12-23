export const altText = 'Escritorio ordenado visto de frente: un notebook abierto encendido y un disco de respaldo con su luz verde al lado. Detrás, una ventana oscura muestra fuegos artificiales verdes y azules que estallan sobre el cielo nocturno.';

export const style = 'iso';
export const camera = { view: 'frontal' };

export async function build({ C, mat, emissive, box, laptop, disk }) {
  const floor = mat('#38414d'), wall = mat('#5b6776');
  const night = mat('#10131c'), frame = mat('#2b3440'), desk = mat('#2b3440');

  // Cuarto
  box([2, 0.05, 0.95], [0, -0.05, 0], floor);
  box([2, 1.1, 0.04], [0, 0, -0.455], wall);

  // Ventana al fondo: panel de cielo nocturno con marco
  box([1.1, 0.72, 0.02], [0, 0.22, -0.425], night, { see: true });
  box([1.16, 0.06, 0.05], [0, 0.18, -0.41], frame);  // marco inferior
  box([1.16, 0.06, 0.05], [0, 0.88, -0.41], frame);  // marco superior
  box([0.06, 0.78, 0.05], [-0.55, 0.16, -0.41], frame);
  box([0.06, 0.78, 0.05], [0.55, 0.16, -0.41], frame);
  box([0.05, 0.72, 0.05], [0, 0.22, -0.41], frame);  // parteluz

  // Fuegos artificiales: racimos de puntos emisivos delante del cielo
  const spark = (cx, cy, color, n, spread) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (let k = 2; k <= 7; k++) {
        const r = (spread * k) / 7, d = 0.006 + k * 0.0025;
        box([d, d, d], [cx + Math.cos(a) * r, cy + Math.sin(a) * r, -0.405], emissive(color, 3));
      }
    }
    box([0.035, 0.035, 0.035], [cx, cy, -0.405], emissive(color, 4)); // centro del estallido
  };
  spark(-0.3, 0.62, C.accent, 10, 0.17);
  spark(0.28, 0.5, C.accent2, 8, 0.12);
  spark(0.12, 0.74, C.accent, 7, 0.09);

  // Escritorio ordenado al frente
  box([1.3, 0.12, 0.4], [0, 0, 0.18], desk);
  laptop([-0.22, 0.2], { screen: C.accent, scale: 1.1 });
  disk([0.3, 0.2], { on: true, scale: 1.1 });
}
