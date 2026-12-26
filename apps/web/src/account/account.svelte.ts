import type { Profile, SignInWay, SoloResult } from '@sudoku/model';

import { dailyRecord } from '../daily/record.svelte';
import { learntLessons } from '../lessons/learnt.svelte';
import { RequestFailed } from '../network/request';
import { identity } from '../room/identity.svelte';
import { randomUuid } from '../room/uuid';
import { bestScores } from '../solo/best-scores.svelte';
import {
  addressOf,
  deleteAccount,
  enterCode,
  fetchAccount,
  fetchRecords,
  rename,
  sendResults,
  shareDays,
  shareLessons,
  signOut,
  type Provider,
} from './api';
import { forgetResults, keepResult, pendingResults } from './pending-results';

const RESULTS_PER_REQUEST = 20;
const DAYS_PER_REQUEST = 400;
const BAD_REQUEST = 400;

class Account {
  status = $state<'loading' | 'ready' | 'failed'>('loading');
  ways = $state.raw<SignInWay[]>([]);
  profile = $state.raw<Profile | null>(null);

  #progressTold: Promise<unknown> = Promise.resolve();

  readonly isOffered = $derived(this.profile !== null || this.ways.length > 0);

  async load(): Promise<void> {
    try {
      const { ways, profile } = await fetchAccount();
      this.ways = ways;
      this.profile = profile;
      this.status = 'ready';
    } catch {
      this.status = 'failed';
      return;
    }
    if (this.profile?.isNamed) identity.name = this.profile.name;
    void this.syncProgress();
    await this.#sync();
    if (this.profile) this.#recallBest().catch(() => undefined);
  }

  async enterWith(provider: Provider, back: string): Promise<void> {
    location.assign(await addressOf(provider, back));
  }

  async enterWithCode(email: string, code: string): Promise<void> {
    await enterCode(email, code);
    await this.load();
  }

  async chooseName(name: string): Promise<void> {
    await rename(name);
    this.#adopt(name);
  }

  rename(name: string): void {
    const before = this.profile;
    this.#adopt(name);
    if (!before || !identity.name || (before.isNamed && before.name === identity.name)) return;
    rename(identity.name).catch(() => undefined);
  }

  record(result: Omit<SoloResult, 'id'>): void {
    keepResult({ id: randomUuid(), ...result });
    void this.syncProgress();
    void this.#sync();
  }

  syncProgress(): Promise<unknown> {
    const tell = () => Promise.allSettled([this.#tellDays(), this.#tellLessons()]);
    return (this.#progressTold = this.#progressTold.then(tell));
  }

  async signOut(): Promise<void> {
    await signOut();
    this.profile = null;
  }

  async delete(): Promise<void> {
    await deleteAccount();
    this.profile = null;
  }

  #adopt(name: string): void {
    identity.name = name;
    if (!this.profile || !identity.name) return;
    this.profile = { ...this.profile, name: identity.name, isNamed: true };
  }

  async #recallBest(): Promise<void> {
    for (const { mode, level, points } of await fetchRecords()) {
      if (mode === 'solo' && points !== null) bestScores.raise(level, points);
    }
  }

  async #tellDays(): Promise<void> {
    let isUpToDate = false;
    while (this.profile && !isUpToDate) {
      const days = dailyRecord.pending.slice(0, DAYS_PER_REQUEST);
      dailyRecord.adopt(await shareDays(dailyRecord.sort(days)), days);
      isUpToDate = dailyRecord.pending.length === 0;
    }
  }

  async #tellLessons(): Promise<void> {
    if (!this.profile) return;
    const lessons = learntLessons.pending;
    learntLessons.adopt(await shareLessons(lessons), lessons);
  }

  async #sync(): Promise<void> {
    while (this.profile) {
      const batch = pendingResults().slice(0, RESULTS_PER_REQUEST);
      if (batch.length === 0) return;
      try {
        await sendResults(batch);
      } catch (error) {
        const isRefused = error instanceof RequestFailed && error.status === BAD_REQUEST;
        if (!isRefused) return;
      }
      forgetResults(batch);
    }
  }
}

export const account = new Account();
