import {
  CHALLENGE_CODE_LENGTH,
  CODE_LENGTH,
  FRIEND_NUMBER_LENGTH,
  LANGUAGES,
  type Language,
} from '@sudoku/model';

import { isoOf, playableDay } from '../daily/calendar';
import { language } from '../text/language.svelte';
import { transition } from '../theme/transition';

type Place =
  | 'home'
  | 'solo'
  | 'daily'
  | 'calendar'
  | 'course'
  | 'rules'
  | 'online'
  | 'search'
  | 'recorded'
  | 'friends'
  | 'records'
  | 'settings'
  | 'account'
  | 'privacy';

export type Route =
  | { screen: Exclude<Place, 'daily' | 'friends'> }
  | { screen: 'daily'; day?: number }
  | { screen: 'lesson'; stage: number }
  | { screen: 'friends'; number?: string }
  | { screen: 'room' | 'challenge'; code: string };

const PATHS: Record<Language, Record<Place, string>> = {
  es: {
    home: '/',
    solo: '/solo',
    daily: '/diario',
    calendar: '/diario/calendario',
    course: '/aprender',
    rules: '/como-se-juega',
    online: '/online',
    search: '/online/buscar',
    recorded: '/online/grabada',
    friends: '/amigos',
    records: '/records',
    settings: '/ajustes',
    account: '/cuenta',
    privacy: '/privacidad',
  },
  en: {
    home: '/',
    solo: '/solo',
    daily: '/daily',
    calendar: '/daily/calendar',
    course: '/learn',
    rules: '/how-to-play',
    online: '/online',
    search: '/online/search',
    recorded: '/online/recorded',
    friends: '/friends',
    records: '/records',
    settings: '/settings',
    account: '/account',
    privacy: '/privacy',
  },
};
const CHALLENGE: Record<Language, string> = { es: '/reto', en: '/challenge' };

const ROOM_PATH = new RegExp(`^/([1-9]{${CODE_LENGTH}})$`);
const DEEP_PATHS = LANGUAGES.map((language) => ({
  friend: new RegExp(`^${PATHS[language].friends}/([1-9]{${FRIEND_NUMBER_LENGTH}})$`),
  day: new RegExp(`^${PATHS[language].daily}/(\\d{4}-\\d{2}-\\d{2})$`),
  lesson: new RegExp(`^${PATHS[language].course}/([1-9]\\d?)$`),
  challenge: new RegExp(`^${CHALLENGE[language]}/([1-9]{${CHALLENGE_CODE_LENGTH}})$`),
}));

const RETURN_KEY = 'sudoku.return';

class Router {
  current = $state.raw<Route>(parse(location.pathname));

  go(route: Route): void {
    history.pushState(null, '', pathOf(route));
    this.#show(route);
  }

  replace(route: Route): void {
    history.replaceState(null, '', pathOf(route));
    this.#show(route);
  }

  signIn(): void {
    sessionStorage.setItem(RETURN_KEY, location.pathname);
    this.go({ screen: 'account' });
  }

  get hasReturn(): boolean {
    return sessionStorage.getItem(RETURN_KEY) !== null;
  }

  comeBack(): void {
    const path = sessionStorage.getItem(RETURN_KEY);
    if (path) this.replace(parse(path));
  }

  forgetReturn(): void {
    sessionStorage.removeItem(RETURN_KEY);
  }

  translate(): void {
    history.replaceState(null, '', pathOf(parse(location.pathname)));
  }

  sync(): void {
    this.#show(parse(location.pathname));
  }

  #show(route: Route): void {
    transition('screen', () => (this.current = route));
  }
}

function parse(path: string): Route {
  const code = ROOM_PATH.exec(path)?.[1];
  if (code) return { screen: 'room', code };
  const places = Object.keys(PATHS.es) as Place[];
  const place = places.find((place) =>
    LANGUAGES.some((language) => PATHS[language][place] === path),
  );
  if (place) return { screen: place };
  return DEEP_PATHS.map((paths) => parseDeep(path, paths)).find(Boolean) ?? { screen: 'home' };
}

function parseDeep(path: string, paths: (typeof DEEP_PATHS)[number]): Route | null {
  const challenge = paths.challenge.exec(path)?.[1];
  if (challenge) return { screen: 'challenge', code: challenge };
  const number = paths.friend.exec(path)?.[1];
  if (number) return { screen: 'friends', number };
  const day = playableDay(paths.day.exec(path)?.[1] ?? '');
  if (day !== null) return { screen: 'daily', day };
  const stage = paths.lesson.exec(path)?.[1];
  return stage ? { screen: 'lesson', stage: Number(stage) } : null;
}

export function pathOf(route: Route): string {
  const paths = PATHS[language.current];
  if (route.screen === 'room') return `/${route.code}`;
  if (route.screen === 'challenge') return `${CHALLENGE[language.current]}/${route.code}`;
  if (route.screen === 'lesson') return `${paths.course}/${route.stage}`;
  if (route.screen === 'friends' && route.number) return `${paths.friends}/${route.number}`;
  if (route.screen === 'daily' && route.day) return `${paths.daily}/${isoOf(route.day)}`;
  return paths[route.screen];
}

export function addressOf(route: Route): string {
  return new URL(pathOf(route), location.href).href;
}

export const router = new Router();
