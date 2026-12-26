import { CONTACT, type Access, type ReportReason } from '@sudoku/model';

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

export function codeLetter(to: string, code: string): Mail {
  return {
    to,
    subject: `${code} es tu código de ennea`,
    text: [
      `Tu código para entrar en ennea es ${code}.`,
      'Caduca en 10 minutos.',
      'Si no lo has pedido tú, puedes ignorar este correo.',
    ].join('\n\n'),
  };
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
