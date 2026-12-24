export type HomeTab = 'alone' | 'friends' | 'world';

export const homeTab = $state<{ current: HomeTab }>({ current: 'alone' });
