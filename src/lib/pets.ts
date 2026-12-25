import { UNITS } from '../data';
import { unitComplete } from './progress';
import { getState, setState, type AppState, type PetCounts } from './store';

/**
 * Pet-Sammlung: Jede geschaffte Lektion und jedes geschaffte Minispiel bringt ein zufälliges Pet
 * mit einer zufälligen Seltenheit. Jedes Pet gibt es in allen Seltenheiten, das Bild bleibt gleich,
 * nur der Stempel ist ein anderer. Je höher die Stufe im Kurs, desto besser die Chancen auf seltene.
 */
export const RARITIES = ['c', 'u', 'r', 'e', 'l'] as const;
export type Rarity = (typeof RARITIES)[number];
export const RARITY_NAMES: Record<Rarity, string> = { c: 'Gewöhnlich', u: 'Ungewöhnlich', r: 'Selten', e: 'Episch', l: 'Legendär' };

/** Chancen in Prozent je Stufe (A1, A1+, A2, B1), Reihenfolge wie RARITIES */
export const ODDS: number[][] = [
  [60, 25, 10, 4, 1],
  [50, 27, 15, 6, 2],
  [40, 28, 19, 9, 4],
  [30, 27, 23, 13, 7],
];

export const PET_GROUPS = [
  { id: 'tier', title: 'Tiere' },
  { id: 'essen', title: 'Essen' },
  { id: 'ort', title: 'Orte' },
  { id: 'kultur', title: 'Kultur' },
] as const;
export type PetGroup = (typeof PET_GROUPS)[number]['id'];

export interface Pet {
  /** steht im Lernstand, deshalb nie ändern */
  id: string;
  group: PetGroup;
  es: string;
  de: string;
  fact: string;
}

const pet = (group: PetGroup, id: string, es: string, de: string, fact: string): Pet => ({ id, group, es, de, fact });

export const PETS: Pet[] = [
  pet('tier', 'lagartija', 'la lagartija', 'die Mauereidechse', 'Sonnt sich an fast jeder warmen Mauer. Wird es brenzlig, lässt sie ihren Schwanz zurück.'),
  pet('tier', 'gaviota', 'la gaviota', 'die Möwe', 'Wohnt am Hafen und interessiert sich sehr für deine Pommes.'),
  pet('tier', 'cabra', 'la cabra', 'die Ziege', '„Estar como una cabra“ heißt: ein bisschen verrückt sein.'),
  pet('tier', 'cerdo', 'el cerdo ibérico', 'das iberische Schwein', 'Lebt unter Eichen in der Dehesa und frisst im Herbst am liebsten Eicheln.'),
  pet('tier', 'ciguena', 'la cigüeña', 'der Storch', 'Baut sein Nest gern auf Kirchtürme. In Alcalá de Henares sieht man besonders viele.'),
  pet('tier', 'burro', 'el burro', 'der Esel', 'Trug früher Wasser, Oliven und Menschen durch die Berge Andalusiens.'),
  pet('tier', 'flamenco', 'el flamenco', 'der Flamingo', 'Heißt genau wie der Tanz. An der Lagune Fuente de Piedra brüten Tausende.'),
  pet('tier', 'camaleon', 'el camaleón', 'das Chamäleon', 'Lebt wild an den Küsten Südspaniens, etwa bei Cádiz und Málaga.'),
  pet('tier', 'oso', 'el oso pardo', 'der Braunbär', 'Streift durch das Kantabrische Gebirge im Norden.'),
  pet('tier', 'perro', 'el perro de agua', 'der Spanische Wasserhund', 'Lockenkopf und Hütehund, der auch Fischern im Wasser half.'),
  pet('tier', 'lobo', 'el lobo ibérico', 'der Iberische Wolf', 'Lebt vor allem im Nordwesten Spaniens und heult nachts durch die Sierra de la Culebra.'),
  pet('tier', 'lince', 'el lince ibérico', 'der Iberische Luchs', 'War fast ausgestorben. Heute leben dank Schutzprogrammen wieder viele in Andalusien.'),

  pet('essen', 'tortilla', 'la tortilla de patatas', 'das Kartoffelomelett', 'Mit oder ohne Zwiebel? Darüber streitet ganz Spanien.'),
  pet('essen', 'gazpacho', 'el gazpacho', 'die kalte Tomatensuppe', 'Kalte Suppe gegen heiße Sommer in Andalusien.'),
  pet('essen', 'churros', 'los churros con chocolate', 'die Churros mit Schokolade', 'Schmecken zum Frühstück genauso wie nach einer langen Nacht.'),
  pet('essen', 'pan', 'el pan con tomate', 'das Brot mit Tomate', 'Tomate, Olivenöl, Salz. Auf Katalanisch heißt es „pa amb tomàquet“.'),
  pet('essen', 'croqueta', 'la croqueta', 'die Krokette', 'Außen knusprig, innen cremig. Die besten macht immer die Oma.'),
  pet('essen', 'sangria', 'la sangría', 'die Sangría', 'Rotwein mit Früchten. Der Name kommt von „sangre“, dem Blut, wegen der Farbe.'),
  pet('essen', 'jamon', 'el jamón', 'der Schinken', 'Hängt in vielen Bars von der Decke und wird hauchdünn geschnitten.'),
  pet('essen', 'horchata', 'la horchata', 'die Erdmandelmilch', 'Valencias Sommergetränk aus Erdmandeln. Dazu tunkt man süße „fartons“.'),
  pet('essen', 'crema', 'la crema catalana', 'die katalanische Creme', 'Unter der Karamellkruste steckt Creme mit Zitrone und Zimt. Zum Aufknacken.'),
  pet('essen', 'pulpo', 'el pulpo a la gallega', 'der Krake auf galicische Art', 'Kommt mit Paprikapulver und grobem Salz auf einen Holzteller.'),
  pet('essen', 'roscon', 'el roscón de Reyes', 'der Dreikönigskuchen', 'Zum 6. Januar. Wer die Figur findet, trägt die Krone. Wer die Bohne findet, zahlt.'),
  pet('essen', 'paella', 'la paella', 'die Paella', 'Kommt aus Valencia. Das Beste ist der „socarrat“, der knusprige Reis am Boden.'),

  pet('ort', 'molino', 'el molino de viento', 'die Windmühle', 'In Consuegra stehen zwölf auf einem Hügel. Don Quijote hielt solche für Riesen.'),
  pet('ort', 'alcala', 'la Puerta de Alcalá', 'das Alcalá-Tor in Madrid', 'Madrids berühmtes Stadttor hat fünf Durchgänge und steht seit 1778.'),
  pet('ort', 'casas', 'las Casas Colgadas', 'die Hängenden Häuser von Cuenca', 'Ihre Holzbalkone ragen direkt über die Schlucht.'),
  pet('ort', 'acueducto', 'el Acueducto de Segovia', 'das Aquädukt von Segovia', 'Die Römer stapelten die Steine ohne Mörtel. Es steht bis heute.'),
  pet('ort', 'giralda', 'la Giralda', 'die Giralda in Sevilla', 'Früher ein Minarett, heute der Glockenturm der Kathedrale.'),
  pet('ort', 'hercules', 'la Torre de Hércules', 'der Herkulesturm in A Coruña', 'Ein römischer Leuchtturm, der noch immer leuchtet.'),
  pet('ort', 'mezquita', 'la Mezquita de Córdoba', 'die Moschee-Kathedrale von Córdoba', 'Über 800 Säulen tragen die rot-weißen Bögen.'),
  pet('ort', 'drac', 'el dragón del Park Güell', 'der Drache im Park Güell', 'Gaudís Mosaik-Echse bewacht die Treppe des Parks in Barcelona.'),
  pet('ort', 'oro', 'la Torre del Oro', 'der Goldturm in Sevilla', 'Wacht seit dem 13. Jahrhundert am Ufer des Guadalquivir.'),
  pet('ort', 'alhambra', 'la Alhambra', 'die Alhambra in Granada', 'Der Name kommt vom arabischen Wort für „die Rote“.'),
  pet('ort', 'teide', 'el Teide', 'der Teide auf Teneriffa', 'Mit 3715 Metern der höchste Berg Spaniens, und ein Vulkan.'),
  pet('ort', 'sagrada', 'la Sagrada Família', 'die Sagrada Família in Barcelona', 'An Gaudís Kirche wird seit 1882 gebaut.'),

  pet('kultur', 'abanico', 'el abanico', 'der Fächer', 'Auf, zu, wedeln: im Sommer in jeder Handtasche.'),
  pet('kultur', 'castanuelas', 'las castañuelas', 'die Kastagnetten', 'Klappern beim Tanzen. Der Name kommt von „castaña“, der Kastanie.'),
  pet('kultur', 'botijo', 'el botijo', 'der Wasserkrug aus Ton', 'Kühlt Wasser ganz ohne Strom, weil es durch den Ton verdunstet.'),
  pet('kultur', 'azulejo', 'el azulejo', 'die bemalte Kachel', 'Der Name kommt aus dem Arabischen, nicht von „azul“.'),
  pet('kultur', 'guitarra', 'la guitarra española', 'die spanische Gitarre', 'Ohne sie kein Flamenco. Paco de Lucía machte sie weltberühmt.'),
  pet('kultur', 'baraja', 'el as de oros', 'das Ass der Münzen', 'Spanische Karten haben Münzen, Kelche, Schwerter und Stöcke.'),
  pet('kultur', 'alpargata', 'la alpargata', 'die Espadrille', 'Leichter Stoffschuh mit einer Sohle aus Pflanzenfasern.'),
  pet('kultur', 'vestido', 'el traje de flamenca', 'das Flamencokleid', 'Rüschen und Punkte: Auf der Feria de Abril in Sevilla trägt es fast jede.'),
  pet('kultur', 'peineta', 'la peineta', 'der hohe Zierkamm', 'Hält die Mantilla, ein Tuch aus Spitze, hoch über dem Kopf.'),
  pet('kultur', 'menina', 'la menina', 'die Hofdame von Velázquez', '„Las Meninas“ von 1656 hängt im Prado in Madrid.'),
  pet('kultur', 'falla', 'la falla', 'die Falla aus Valencia', 'Riesige Figuren, an denen ein Jahr gebaut wird. In der Nacht zum 20. März brennen sie.'),
  pet('kultur', 'quijote', 'don Quijote', 'der Ritter von La Mancha', 'Der Ritter mit der Rasierschüssel auf dem Kopf, erfunden 1605 von Cervantes.'),
];

export const PET_BY_ID: Record<string, Pet> = Object.fromEntries(PETS.map((p) => [p.id, p]));

/** Stufe, die du im Kurs erreicht hast: die der Einheit nach der letzten bestandenen. Übersprungene Lektionen davor zählen nicht dagegen. */
export function petLevel(s: AppState): number {
  const last = UNITS.reduce((max, u, i) => (unitComplete(s, u) ? i : max), -1);
  return UNITS[Math.min(last + 1, UNITS.length - 1)].level;
}

export const oddsFor = (level: number) => ODDS[Math.min(Math.max(level, 1), ODDS.length) - 1];

export function rollPet(level: number, random: () => number = Math.random): { pet: Pet; rarity: Rarity } {
  let x = random() * 100;
  const at = oddsFor(level).findIndex((p) => (x -= p) < 0);
  return { pet: PETS[Math.floor(random() * PETS.length)], rarity: RARITIES[Math.max(at, 0)] };
}

export interface PetCatch {
  pet: Pet;
  rarity: Rarity;
  /** pet: zum ersten Mal, stamp: neue Seltenheit eines bekannten Pets, again: beides schon da */
  news: 'pet' | 'stamp' | 'again';
  /** so oft hast du es jetzt in dieser Seltenheit */
  n: number;
}

/** Ein Pet auslosen und in die Sammlung legen */
export function catchPet(random?: () => number): PetCatch {
  const { pet, rarity } = rollPet(petLevel(getState()), random);
  const had = getState().pets?.[pet.id];
  const n = (had?.[rarity] || 0) + 1;
  setState((s) => ({ ...s, pets: { ...s.pets, [pet.id]: { ...s.pets?.[pet.id], [rarity]: n } } }));
  return { pet, rarity, news: !had ? 'pet' : n === 1 ? 'stamp' : 'again', n };
}

export const petsFound = (s: AppState) => PETS.filter((p) => s.pets?.[p.id]).length;
export const stampsFound = (s: AppState) => PETS.reduce((sum, p) => sum + RARITIES.filter((r) => s.pets?.[p.id]?.[r]).length, 0);
/** höchste Seltenheit, in der du ein Pet hast */
export const bestRarity = (counts: PetCounts): Rarity => [...RARITIES].reverse().find((r) => counts[r]) ?? 'c';
