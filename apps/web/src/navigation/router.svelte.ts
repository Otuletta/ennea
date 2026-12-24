import { CODE_LENGTH } from '@sudoku/model';

import { transition } from '../theme/transition';

export type Route = { screen: 'home' } | { screen: 'solo' } | { screen: 'room'; code: string };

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
  if (path === '/solo') return { screen: 'solo' };
  const code = ROOM_PATH.exec(path)?.[1];
  return code ? { screen: 'room', code } : { screen: 'home' };
}

export function pathOf(route: Route): string {
  if (route.screen === 'room') return `/${route.code}`;
  return route.screen === 'solo' ? '/solo' : '/';
}

export const router = new Router();
