import type { Boost, Hazard } from '@sudoku/model';

import type { Description } from '../shapes';
import { count } from './formats';

export const HAZARDS: Record<Hazard, Description> = {
  burn: { name: 'Quemadura', detail: 'Pierdes un número cada 4 s. Acierta uno y se apaga.' },
  fog: { name: 'Niebla', detail: 'Un bloque se tapa 10 s.' },
  lock: { name: 'Candado', detail: 'Un bloque se cierra 15 s.' },
  blackout: { name: 'A oscuras', detail: 'En 15 s no se iluminan los números iguales.' },
  bomb: { name: 'Bomba', detail: 'Resuelve su casilla en 20 s o pierdes 2 números.' },
  amnesia: { name: 'Olvido', detail: 'Se borran tus notas de un bloque.' },
  thinIce: { name: 'Hielo fino', detail: 'Si fallas en 20 s, te congelas el doble.' },
  debt: { name: 'Deuda', detail: 'Tus 3 próximos aciertos no dan puntos.' },
};

export const BOOSTS: Record<Boost, Description> = {
  fever: { name: 'Fiebre', detail: 'Tus puntos valen el doble 15 s.' },
  reveal: { name: 'Revelar', detail: 'Pone un número por ti.' },
  shield: { name: 'Escudo', detail: 'Tu próximo fallo no tiene castigo.' },
  spotlight: { name: 'Foco', detail: 'Ilumina la casilla más fácil.' },
  counterattack: { name: 'Contraataque', detail: 'Manda un castigo a un rival.' },
  domino: { name: 'Dominó', detail: 'Tu próximo acierto pone otro número del bloque.' },
  mirror: { name: 'Espejo', detail: 'Devuelve el próximo ataque.' },
  theft: { name: 'Robo', detail: 'Quita a un rival el poder que guarda.' },
  wildcard: { name: 'Comodín', detail: 'Rellena la casilla vacía que elijas.' },
  blizzard: { name: 'Ventisca', detail: 'Congela 3 s a todos tus rivales.' },
  autoNotes: { name: 'Autonotas', detail: 'Escribe las notas que te faltan.' },
};

export const AILMENTS: Record<Exclude<Hazard, 'amnesia'> | 'freeze', string> = {
  freeze: 'Congelado',
  burn: HAZARDS.burn.name,
  fog: HAZARDS.fog.name,
  lock: HAZARDS.lock.name,
  blackout: HAZARDS.blackout.name,
  bomb: HAZARDS.bomb.name,
  thinIce: HAZARDS.thinIce.name,
  debt: HAZARDS.debt.name,
};

export const RESCUE: Description = {
  name: 'Contraataque',
  detail: 'Quita el castigo a un compañero.',
};

const FEMININE = new Set<Hazard>(['burn', 'fog', 'bomb', 'debt']);

export const powersText = {
  powers: 'Poderes',
  on: 'Con poderes',
  off: 'Sin poderes',
  offDetail: 'Un fallo solo te congela unos segundos.',
  settingDetail: 'Al fallar te toca un castigo. Con 8 aciertos seguidos ganas un poder.',
  drawn: 'En cada partida salen tres y tres.',
  inThisGame: 'En esta partida',
  hazards: 'Al fallar',
  boosts: 'Al ir en racha',
  rare: 'Los raros',
  rareDetail: 'Con 16 aciertos seguidos.',
  golden: 'Casilla dorada',
  goldenDetail: 'Quien la resuelve antes gana un poder.',
  power: 'Poder',
  charge: (charge: number, needed: number) => `${charge} de ${needed} aciertos`,
  chargeShort: (charge: number, needed: number) => `${charge}/${needed}`,
  use: (name: string) => `Usar ${name}`,
  about: 'Ver los poderes',
  armed: (name: string) => `${name} en marcha`,
  armedAlready: 'Ya tienes uno en marcha.',
  pickEmptyCell: 'Elige antes una casilla vacía.',
  notedAlready: 'Ya tienes notas en todas las casillas.',
  toWhom: '¿A quién?',
  busy: 'Ya tiene un castigo',
  unharmed: 'No tiene ningún castigo',
  emptyHanded: 'No guarda ningún poder',
  keeps: (name: string) => `Guarda ${name}`,
  nobody: 'Ahora mismo no hay nadie a quien puedas mandárselo.',
  nobodyToHelp: 'Ahora mismo nadie de tu equipo tiene un castigo.',
  shortCounterattack: 'Contra',

  inFever: (seconds: number) => `Fiebre ${seconds} s`,
  burning: 'Quemadura: acierta',
  fogged: (seconds: number) => `Niebla ${seconds} s`,
  locked: (seconds: number) => `Candado ${seconds} s`,
  dark: (seconds: number) => `A oscuras ${seconds} s`,
  ticking: (seconds: number) => `Bomba: ${seconds} s`,
  onThinIce: (seconds: number) => `Hielo fino ${seconds} s`,
  inDebt: (left: number) => `Deuda: ${count(left, 'acierto', 'aciertos')}`,

  sentBy: (name: string, hazard: Hazard) =>
    `Te ${FEMININE.has(hazard) ? 'la' : 'lo'} manda ${name}`,
  bounced: (name: string) => `${name} te lo ha devuelto.`,
  reflected: (name: string) => `Se lo devuelves a ${name}.`,
  robbed: (name: string) => `${name} te ha quitado el poder.`,
  blizzardFrom: (name: string) => `Ventisca de ${name}: 3 s sin poner números.`,
  shielded: 'El fallo no cuenta.',
  goldenGoesTo: (name: string) => `Se la lleva ${name}.`,
  exploded: 'Pierdes los números que ha alcanzado.',
  defused: 'Desactivada a tiempo.',
  relievedByMate: 'Te ha quitado el castigo.',
  notedByMate: (name: string) => `${name} escribe las notas que faltan.`,

  fogCell: 'tapada por la niebla',
  lockedCell: 'cerrada',
  bombCell: 'con una bomba',
  goldenCell: 'dorada',
  spotlitCell: 'iluminada',
};
