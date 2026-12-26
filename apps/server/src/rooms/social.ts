import type { PlayerId, ServerMessage, SocialMessage } from '@sudoku/model';

import type { Friends } from '../friends/friends';
import type { Suspect } from '../mail/letters';
import type { Reports } from '../reports/reports';
import type { Replica } from './replica';

const LINES_REPORTED = 10;

type Wanted<Type> = SocialMessage & { type: Type };

export class Social {
  readonly #friends: Friends;
  readonly #reports: Reports;

  constructor(friends: Friends, reports: Reports) {
    this.#friends = friends;
    this.#reports = reports;
  }

  answer(
    room: string,
    replica: Replica,
    you: PlayerId,
    message: SocialMessage,
  ): Promise<ServerMessage> {
    return message.type === 'report'
      ? this.#report(room, replica, you, message)
      : this.#introduce(replica, you, message);
  }

  async #introduce(
    { seats }: Replica,
    you: PlayerId,
    { type, player }: Wanted<'meet' | 'befriend'>,
  ): Promise<ServerMessage> {
    const [member, other] = [seats.memberAs(you), seats.memberAs(player)];
    if (!member || !other) return { type: 'met', player, as: 'guest' };
    if (type === 'befriend') await this.#friends.askMember(member, other);
    return { type: 'met', player, as: await this.#friends.between(member, other) };
  }

  async #report(
    room: string,
    replica: Replica,
    you: PlayerId,
    { player, reason, details }: Wanted<'report'>,
  ): Promise<ServerMessage> {
    const roster = replica.view(you)?.roster;
    const suspect = (id: PlayerId): Suspect | null => {
      const name = roster?.players.find((candidate) => candidate.id === id)?.name;
      return name === undefined ? null : { name, member: replica.seats.memberAs(id) ?? null };
    };
    const [reporter, reported] = [suspect(you), suspect(player)];
    if (!roster || !reporter || !reported || player === you) {
      return { type: 'reported', player, isSent: false };
    }
    const lines = replica.chat().filter((line) => line.player === player);
    const isSent = await this.#reports.send({
      room,
      access: roster.access,
      reason,
      details: details.replace(/\p{Cc}+/gu, ' ').trim(),
      from: you,
      about: player,
      reporter,
      reported,
      lines: lines.slice(-LINES_REPORTED).map(({ text }) => text),
    });
    return { type: 'reported', player, isSent };
  }
}
