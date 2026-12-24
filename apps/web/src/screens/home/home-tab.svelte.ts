export type HomeTab = 'alone' | 'together';

export const homeTab = $state<{ current: HomeTab }>({ current: 'alone' });
