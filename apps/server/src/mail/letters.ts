import { CONTACT, type Access, type Language, type ReportReason } from '@sudoku/model';

import type { Mail } from './mail';

const REASONS: Record<ReportReason, string> = {
  abuse: 'Insultos o acoso',
  name: 'Nombre ofensivo',
  spam: 'Molesta o llena el chat',
  cheating: 'Hace trampas',
  other: 'Otro motivo',
};

export interface Suspect {
  name: string;
  member: string | null;
}

export interface Complaint {
  room: string;
  access: Access;
  reason: ReportReason;
  details: string;
  reporter: Suspect;
  reported: Suspect;
  lines: string[];
}

const CODE_LETTERS: Record<Language, (code: string) => { subject: string; lines: string[] }> = {
  es: (code) => ({
    subject: `${code} es tu código de Enneada`,
    lines: [
      `Tu código para entrar en Enneada es ${code}.`,
      'Caduca en 10 minutos.',
      'Si no lo has pedido tú, puedes ignorar este correo.',
    ],
  }),
  en: (code) => ({
    subject: `${code} is your Enneada code`,
    lines: [
      `Your code to sign in to Enneada is ${code}.`,
      'It expires in 10 minutes.',
      'If you did not ask for it, you can ignore this email.',
    ],
  }),
};

export function codeLetter(to: string, code: string, language: Language): Mail {
  const { subject, lines } = CODE_LETTERS[language](code);
  return { to, subject, text: lines.join('\n\n') };
}

export function reportLetter(complaint: Complaint): Mail {
  const { room, access, reason, details, reporter, reported, lines } = complaint;
  const said = lines.map((line) => `- ${line}`).join('\n');
  return {
    to: CONTACT,
    subject: `Denuncia a ${reported.name}: ${REASONS[reason].toLowerCase()}`,
    text: [
      `Motivo: ${REASONS[reason]}`,
      details && `Lo que cuenta: ${details}`,
      `Denuncia a: ${describe(reported)}\nLo envía: ${describe(reporter)}`,
      `Sala ${room}, ${access === 'world' ? 'entre desconocidos' : 'con invitación'}`,
      said && `Lo último que ha escrito ${reported.name}:\n${said}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
  };
}

function describe({ name, member }: Suspect): string {
  return `${name} (${member ? `cuenta ${member}` : 'sin cuenta'})`;
}
