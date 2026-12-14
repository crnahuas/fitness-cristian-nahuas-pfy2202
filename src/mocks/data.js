export const workouts = [
  {
    id: "fuerza-base",
    title: "Fuerza desde cero",
    duration: 30,
    category: "Fuerza",
    level: "Inicial",
    description:
      "Un entrenamiento de cuerpo completo para construir una base, a tu ritmo.",
    equipment: "Mancuernas y colchoneta",
    calories: 180,
    exercises: [
      {
        name: "Sentadilla con mancuerna",
        sets: 3,
        repetitions: "12",
        rest: 60,
      },
      { name: "Remo con mancuernas", sets: 3, repetitions: "10", rest: 60 },
      { name: "Press de hombros", sets: 3, repetitions: "10", rest: 60 },
      { name: "Plancha", sets: 3, repetitions: "30 segundos", rest: 30 },
    ],
  },
  {
    id: "cardio-activo",
    title: "Cardio a tu ritmo",
    duration: 20,
    category: "Cardio",
    level: "Inicial",
    description:
      "Activa todo el cuerpo con movimientos sencillos y sin equipamiento.",
    equipment: "Sin equipamiento",
    calories: 140,
    exercises: [
      {
        name: "Marcha en el lugar",
        sets: 3,
        repetitions: "60 segundos",
        rest: 30,
      },
      { name: "Paso lateral", sets: 3, repetitions: "20", rest: 30 },
      {
        name: "Rodillas arriba",
        sets: 3,
        repetitions: "30 segundos",
        rest: 30,
      },
    ],
  },
  {
    id: "movilidad-diaria",
    title: "Movilidad diaria",
    duration: 15,
    category: "Movilidad",
    level: "Inicial",
    description:
      "Una pausa para mover las articulaciones y recuperar amplitud de movimiento.",
    equipment: "Colchoneta",
    calories: 50,
    exercises: [
      { name: "Rotación de hombros", sets: 2, repetitions: "12", rest: 15 },
      {
        name: "Movilidad de cadera",
        sets: 2,
        repetitions: "10 por lado",
        rest: 15,
      },
      { name: "Gato y vaca", sets: 2, repetitions: "10", rest: 15 },
    ],
  },
  {
    id: "fuerza-tren-superior",
    title: "Tren superior",
    duration: 40,
    category: "Fuerza",
    level: "Intermedio",
    description: "Trabaja brazos, espalda y hombros con una rutina de fuerza.",
    equipment: "Mancuernas y banco",
    calories: 240,
    exercises: [
      { name: "Press en banco", sets: 4, repetitions: "10", rest: 90 },
      {
        name: "Remo unilateral",
        sets: 3,
        repetitions: "12 por lado",
        rest: 60,
      },
      { name: "Curl de bíceps", sets: 3, repetitions: "12", rest: 60 },
    ],
  },
  {
    id: "cardio-intervalos",
    title: "Energía por intervalos",
    duration: 25,
    category: "Cardio",
    level: "Intermedio",
    description:
      "Alterna períodos de movimiento y descanso en una sesión dinámica.",
    equipment: "Sin equipamiento",
    calories: 220,
    exercises: [
      { name: "Jumping jacks", sets: 4, repetitions: "30 segundos", rest: 30 },
      { name: "Escaladores", sets: 4, repetitions: "20", rest: 30 },
      { name: "Sentadilla con salto", sets: 4, repetitions: "10", rest: 45 },
    ],
  },
  {
    id: "movilidad-recuperacion",
    title: "Vuelta a la calma",
    duration: 10,
    category: "Movilidad",
    level: "Inicial",
    description: "Cierra tu día con una secuencia suave de movilidad.",
    equipment: "Colchoneta",
    calories: 30,
    exercises: [
      {
        name: "Estiramiento de cuádriceps",
        sets: 2,
        repetitions: "30 segundos por lado",
        rest: 15,
      },
      {
        name: "Rotación torácica",
        sets: 2,
        repetitions: "8 por lado",
        rest: 15,
      },
    ],
  },
];
export const summaries = workouts.map(
  ({ id, title, duration, category, level }) => ({
    id,
    title,
    duration,
    category,
    level,
  }),
);
