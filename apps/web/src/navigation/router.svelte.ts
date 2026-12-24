import { CODE_LENGTH, FRIEND_NUMBER_LENGTH } from '@sudoku/model';

import { transition } from '../theme/transition';

type Place = 'home' | 'solo' | 'friends' | 'world' | 'account';

export type Route =
  | { screen: Exclude<Place, 'friends'> }
  | { screen: 'friends'; number?: string }
  | { screen: 'room'; code: string };

const PATHS: Record<Place, string> = {
  home: '/',
  solo: '/solo',
  friends: '/amigos',
  world: '/online',
  account: '/cuenta',
};

const ROOM_PATH = new RegExp(`^/([1-9]{${CODE_LENGTH}})$`);
const FRIEND_PATH = new RegExp(`^${PATHS.friends}/([1-9]{${FRIEND_NUMBER_LENGTH}})$`);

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
  const number = FRIEND_PATH.exec(path)?.[1];
  if (number) return { screen: 'friends', number };
  const places = Object.keys(PATHS) as Place[];
  return { screen: places.find((place) => PATHS[place] === path) ?? 'home' };
}

export function pathOf(route: Route): string {
  if (route.screen === 'room') return `/${route.code}`;
  if (route.screen === 'friends' && route.number) return `${PATHS.friends}/${route.number}`;
  return PATHS[route.screen];
}

export const router = new Router();
