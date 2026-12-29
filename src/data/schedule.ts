export const campus = "Santiago Vitacura",
  semester = "2026-2",
  zone = "America/Santiago";
export const subjects = [
  {
    name: "Econometría",
    code: "ICS294",
    teacher: "Jocelyn Andrea Tapia Stefanoni",
    credits: 7,
    section: "101",
    color: "#FF2994",
    light: "#FFD1E8",
  },
  {
    name: "Macroeconomía",
    code: "ICS263",
    teacher: "Nicole Ester Norel Dujovne",
    credits: 5,
    section: "101",
    color: "#D5A3FF",
    light: "#F1E3FF",
  },
  {
    name: "Marketing Táctico",
    code: "ICS232",
    teacher: "Rodrigo Sebastián Calderón Pizarro",
    credits: 6,
    section: "100",
    color: "#FF85BD",
    light: "#FFE1EF",
  },
].map((s) => ({ ...s, goal: 4, notes: "" }));
const slot = (
  course: number,
  day: number,
  start: string,
  end: string,
  block: number,
  room: string,
  help = false,
) => ({
  course,
  day,
  start,
  end,
  blocks: block + " y " + (block + 1),
  room,
  help,
});
export const sessions = [
  slot(0, 1, "12:30", "13:40", 7, "A108 H"),
  slot(2, 1, "14:40", "15:50", 9, "A112 H", true),
  slot(2, 2, "09:40", "10:50", 3, "B203 H"),
  slot(0, 2, "14:40", "15:50", 9, "BELLOTO 2 H", true),
  slot(1, 3, "09:40", "10:50", 3, "B202 H"),
  slot(0, 3, "16:05", "17:15", 11, "A112 H"),
  slot(0, 3, "17:30", "18:40", 13, "A112 H"),
  slot(2, 4, "08:15", "09:25", 1, "B203 H"),
  slot(1, 4, "16:05", "17:15", 11, "A101 H", true),
  slot(1, 5, "12:30", "13:40", 7, "A101 H"),
];
export type Slot = (typeof sessions)[number];
export const days = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
