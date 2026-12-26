export interface Palette {
  isDark: boolean;
  fire: string[];
  smoke: string;
  steam: string;
  ice: string[];
  snow: string;
  gold: string[];
  boon: string[];
  harm: string;
  ink: string;
}

const DARK: Palette = {
  isDark: true,
  fire: ['#fff1b8', '#ffb547', '#ff6b35', '#c81d25'],
  smoke: '#4a5560',
  steam: '#c9dde4',
  ice: ['#f4fcff', '#bfeefa', '#74d6ea'],
  snow: '#eefaff',
  gold: ['#fff4c2', '#ffd25e', '#f0a42e'],
  boon: ['#f4fcfe', '#a8ebf7', '#74d6ea'],
  harm: '#ff8d7c',
  ink: '#f3fafc',
};

const LIGHT: Palette = {
  isDark: false,
  fire: ['#ffc53d', '#ff8a1f', '#f0541e', '#b81d13'],
  smoke: '#5d6b74',
  steam: '#8fa9b3',
  ice: ['#7cc7da', '#3fa3bd', '#1d7f99'],
  snow: '#5fb0c6',
  gold: ['#f2c14a', '#d99a1c', '#a86f00'],
  boon: ['#4ba3b7', '#1f8aa3', '#06738c'],
  harm: '#b3261e',
  ink: '#0b2630',
};

export const paletteFor = (isDark: boolean): Palette => (isDark ? DARK : LIGHT);
