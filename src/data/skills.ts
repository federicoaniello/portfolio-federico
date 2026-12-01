/*
 * Skills, taken from the CV. Technology names are language-neutral and live here; all prose is in
 * messages/<locale>.json under "Skills".
 *
 * `level` (1-10) and `tier` are my reading of the CV, not measured values:
 *   core  = the stack used every day in production
 *   solid = used regularly
 *   basic = working knowledge (the CV itself marks C# and SQL as "base")
 * Edit them here and the whole page follows.
 */

export type Tier = 'core' | 'solid' | 'basic';

export type CoreSkill = {
  id: 'vue' | 'ts' | 'angular' | 'tailwind' | 'build' | 'testing' | 'arch' | 'a11y';
  /** Short label printed on the cartridge. */
  abbr: string;
  /** Technology name, or null when the (translated) category name is used instead. */
  name: string | null;
  level: number;
  /** Cartridge label: fill colour class + the text colour that stays legible on it. */
  color: string;
  on: string;
  /** Colour of the level meter (a bright palette entry that reads on both themes). */
  meter: string;
};

export const CORE_SKILLS: CoreSkill[] = [
  { id: 'vue', abbr: 'VUE', name: 'Vue.js 3', level: 9, color: 'bg-px-green', on: 'text-px-dark', meter: '#5f9f78' },
  { id: 'ts', abbr: 'TS', name: 'TypeScript', level: 9, color: 'bg-px-blue', on: 'text-white', meter: '#7ba3cc' },
  { id: 'angular', abbr: 'NG', name: 'Angular', level: 7, color: 'bg-px-red', on: 'text-white', meter: '#c48a62' },
  { id: 'tailwind', abbr: 'TW', name: 'Tailwind CSS v4', level: 8, color: 'bg-px-cyan', on: 'text-px-dark', meter: '#96c8cc' },
  { id: 'build', abbr: 'VITE', name: null, level: 8, color: 'bg-px-yellow', on: 'text-px-dark', meter: '#dcc072' },
  { id: 'testing', abbr: 'TEST', name: null, level: 8, color: 'bg-px-lime', on: 'text-px-dark', meter: '#a4c485' },
  { id: 'arch', abbr: 'SOLID', name: null, level: 9, color: 'bg-px-orange', on: 'text-px-dark', meter: '#c48a62' },
  { id: 'a11y', abbr: 'A11Y', name: null, level: 7, color: 'bg-px-sky', on: 'text-px-dark', meter: '#7ba3cc' },
];

export type SkillGroup = {
  id: 'languages' | 'frameworks' | 'ui' | 'build' | 'testing' | 'architecture' | 'integrations' | 'tools';
  skills: Array<[name: string, tier: Tier]>;
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    skills: [
      ['TypeScript', 'core'],
      ['JavaScript (ES6+)', 'core'],
      ['HTML5', 'core'],
      ['CSS3', 'core'],
      ['Sass/SCSS', 'solid'],
      ['C#', 'basic'],
      ['SQL', 'basic'],
    ],
  },
  {
    id: 'frameworks',
    skills: [
      ['Vue.js 3', 'core'],
      ['Composition API', 'core'],
      ['Pinia', 'core'],
      ['Vue Router', 'core'],
      ['Zod', 'core'],
      ['vee-validate', 'solid'],
      ['Vue.js 2', 'solid'],
      ['Vuex', 'solid'],
      ['Vuelidate', 'solid'],
      ['Angular', 'solid'],
      ['RxJS', 'solid'],
      ['Ionic', 'solid'],
      ['React', 'basic'],
    ],
  },
  {
    id: 'ui',
    skills: [
      ['Tailwind CSS v4', 'core'],
      ['Design tokens', 'core'],
      ['Responsive design', 'core'],
      ['Accessibility (WCAG)', 'core'],
      ['European Accessibility Act', 'core'],
      ['Bootstrap 5', 'solid'],
      ['GSAP', 'solid'],
      ['Foundation', 'basic'],
    ],
  },
  {
    id: 'build',
    skills: [
      ['Vite', 'core'],
      ['ESLint', 'core'],
      ['Webpack 5', 'solid'],
      ['Rollup', 'solid'],
      ['Bun', 'solid'],
      ['npm', 'solid'],
      ['Prettier', 'solid'],
      ['vue-tsc', 'solid'],
      ['Yarn', 'basic'],
    ],
  },
  {
    id: 'testing',
    skills: [
      ['Vitest', 'core'],
      ['Vue Test Utils', 'core'],
      ['Cypress', 'core'],
      ['Playwright', 'core'],
      ['TDD', 'core'],
      ['Testing Library', 'solid'],
    ],
  },
  {
    id: 'architecture',
    skills: [
      ['SOLID', 'core'],
      ['Dependency Injection', 'core'],
      ['Strategy', 'core'],
      ['Facade', 'solid'],
      ['Proxy', 'solid'],
      ['Micro-frontend', 'solid'],
      ['Embeddable libraries', 'solid'],
      ['Backend-for-Frontend', 'solid'],
    ],
  },
  {
    id: 'integrations',
    skills: [
      ['REST API', 'core'],
      ['Axios', 'solid'],
      ['SignalR', 'solid'],
      ['postMessage / iframe', 'solid'],
      ['Google Tag Manager', 'solid'],
      ['Klarna', 'solid'],
      ['Expivi 3D', 'solid'],
      ['Unleash (feature flags)', 'solid'],
    ],
  },
  {
    id: 'tools',
    skills: [
      ['Git', 'core'],
      ['Git Flow', 'solid'],
      ['Azure DevOps', 'solid'],
      ['AI-assisted dev (Claude Code)', 'solid'],
      ['Postman', 'solid'],
      ['Swagger', 'solid'],
      ['ASP.NET Core (Razor, Minimal API)', 'basic'],
    ],
  },
];

/** The scrolling ticker and the hero sheet: the headline stack, in order of weight. */
export const TICKER: string[] = [
  'Vue.js 3',
  'TypeScript',
  'Angular',
  'Tailwind CSS v4',
  'Pinia',
  'Vite',
  'Vitest',
  'Cypress',
  'Playwright',
  'SOLID',
  'Dependency Injection',
  'Zod',
  'Accessibility',
  'Webpack → Vite',
  'Bootstrap → Tailwind',
  'jQuery → Vue',
  'Angular 8 → 15',
];
