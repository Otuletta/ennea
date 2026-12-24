import { CODE_LENGTH } from '@sudoku/model';

import { transition } from '../theme/transition';

type Place = 'home' | 'solo' | 'friends' | 'world' | 'account';

export type Route = { screen: Place } | { screen: 'room'; code: string };

const PATHS: Record<Place, string> = {
  home: '/',
  solo: '/solo',
  friends: '/amigos',
  world: '/mundo',
  account: '/cuenta',
};

const ROOM_PATH = new RegExp(`^/([1-9]{${CODE_LENGTH}})$`);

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
  const places = Object.keys(PATHS) as Place[];
  return { screen: places.find((place) => PATHS[place] === path) ?? 'home' };
}

export function pathOf(route: Route): string {
  return route.screen === 'room' ? `/${route.code}` : PATHS[route.screen];
}

export const router = new Router();
