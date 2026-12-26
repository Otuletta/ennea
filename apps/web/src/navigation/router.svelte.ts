import { CHALLENGE_CODE_LENGTH, CODE_LENGTH, FRIEND_NUMBER_LENGTH } from '@sudoku/model';

import { isoOf, playableDay } from '../daily/calendar';
import { transition } from '../theme/transition';

type Place =
  | 'home'
  | 'solo'
  | 'daily'
  | 'calendar'
  | 'course'
  | 'online'
  | 'search'
  | 'recorded'
  | 'friends'
  | 'account'
  | 'privacy';

export type Route =
  | { screen: Exclude<Place, 'daily' | 'friends'> }
  | { screen: 'daily'; day?: number }
  | { screen: 'lesson'; stage: number }
  | { screen: 'friends'; number?: string }
  | { screen: 'room' | 'challenge'; code: string };

const PATHS: Record<Place, string> = {
  home: '/',
  solo: '/solo',
  daily: '/diario',
  calendar: '/diario/calendario',
  course: '/aprender',
  online: '/online',
  search: '/online/buscar',
  recorded: '/online/grabada',
  friends: '/amigos',
  account: '/cuenta',
  privacy: '/privacidad',
};

const ROOM_PATH = new RegExp(`^/([1-9]{${CODE_LENGTH}})$`);
const FRIEND_PATH = new RegExp(`^${PATHS.friends}/([1-9]{${FRIEND_NUMBER_LENGTH}})$`);
const DAY_PATH = new RegExp(`^${PATHS.daily}/(\\d{4}-\\d{2}-\\d{2})$`);
const LESSON_PATH = new RegExp(`^${PATHS.course}/([1-9]\\d?)$`);
const CHALLENGE_PATH = new RegExp(`^/reto/([1-9]{${CHALLENGE_CODE_LENGTH}})$`);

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
  const challenge = CHALLENGE_PATH.exec(path)?.[1];
  if (challenge) return { screen: 'challenge', code: challenge };
  const number = FRIEND_PATH.exec(path)?.[1];
  if (number) return { screen: 'friends', number };
  const day = playableDay(DAY_PATH.exec(path)?.[1] ?? '');
  if (day !== null) return { screen: 'daily', day };
  const stage = LESSON_PATH.exec(path)?.[1];
  if (stage) return { screen: 'lesson', stage: Number(stage) };
  const places = Object.keys(PATHS) as Place[];
  return { screen: places.find((place) => PATHS[place] === path) ?? 'home' };
}

export function pathOf(route: Route): string {
  if (route.screen === 'room') return `/${route.code}`;
  if (route.screen === 'challenge') return `/reto/${route.code}`;
  if (route.screen === 'lesson') return `${PATHS.course}/${route.stage}`;
  if (route.screen === 'friends' && route.number) return `${PATHS.friends}/${route.number}`;
  if (route.screen === 'daily' && route.day) return `${PATHS.daily}/${isoOf(route.day)}`;
  return PATHS[route.screen];
}

export function addressOf(route: Route): string {
  return new URL(pathOf(route), location.href).href;
}

export const router = new Router();
