/*
 * Work history, taken from the CV. Dates, stacks and numbers are language-neutral and live here;
 * titles and bullet points are in messages/<locale>.json under "Experience".
 * `end: null` means "present".
 */

export type MetricKey = 'tests' | 'suites' | 'e2e' | 'microapps' | 'majors' | 'releases';

export type Project = {
  id: 'rdi' | 'estore' | 'catalog' | 'store' | 'expivi';
  /** Product name; it is a proper noun, so it is not translated. */
  name: string;
  start: string;
  end: string | null;
  stack: string[];
  metrics: Array<[value: string, key: MetricKey]>;
};

export type Role = {
  id: 'exprivia' | 'internship';
  start: string;
  end: string;
};

export const EDILPORTALE = {
  name: 'Edilportale S.p.A.',
  start: '01/2023',
  end: null as string | null,
  products: 'Archiproducts · Archiproducts Store · Archipassport',
};

export const PROJECTS: Project[] = [
  {
    id: 'rdi',
    name: 'RDI',
    start: '12/2025',
    end: null,
    stack: ['Vue.js 3.5', 'TypeScript (strict)', 'Vite 7', 'Vue Router', 'Zod', 'vee-validate', 'Vitest', 'Testing Library', 'Playwright', 'Bun'],
    metrics: [
      ['~270', 'tests'],
      ['55', 'suites'],
    ],
  },
  {
    id: 'estore',
    name: 'eStore',
    start: '09/2024',
    end: '10/2025',
    stack: ['Vue.js 3.5', 'TypeScript', 'Vite 6', 'SCSS', 'Cypress', 'ESLint 9', 'Bun', 'ASP.NET Core (BFF)'],
    metrics: [['~60', 'e2e']],
  },
  {
    id: 'catalog',
    name: 'EcommerceCatalog',
    start: '08/2023',
    end: null,
    stack: ['Vue.js 3.5', 'Composition API', 'TypeScript', 'Pinia', 'Vue Router', 'Vite 7', 'Tailwind CSS v4', 'SignalR', 'Vitest', 'Cypress'],
    metrics: [],
  },
  {
    id: 'store',
    name: 'Archiproducts Store & Archiseller',
    start: '06/2023',
    end: null,
    stack: ['Vue.js 2.7', 'Vuex', 'Vue Router', 'Vuelidate', 'JavaScript', 'Webpack 5', 'Sass', 'Foundation', 'Bootstrap 5', 'ASP.NET Core MVC (Razor)'],
    metrics: [['9', 'microapps']],
  },
  {
    id: 'expivi',
    name: 'Expivi Integration',
    start: '08/2023',
    end: '03/2025',
    stack: ['TypeScript 5', 'RxJS 7', 'Rollup 4 (UMD + ESM)', 'Azure Artifacts'],
    metrics: [['4.0 → 4.2.1', 'releases']],
  },
];

export const EXPRIVIA = {
  name: 'Exprivia S.p.A.',
  place: 'Molfetta (BA)',
  clients: 'Eni Plenitude · Mooney S.p.A.',
  roles: [
    { id: 'exprivia', start: '11/2021', end: '01/2023', stack: ['Angular 8 → 15', 'Ionic 3 → 6', 'TypeScript', 'GSAP', 'ScrollTrigger'], metrics: [['7', 'majors']] },
    { id: 'internship', start: '03/2021', end: '07/2021', stack: ['Angular'], metrics: [] },
  ] as Array<Role & { stack: string[]; metrics: Array<[string, MetricKey]> }>,
};

/** The four migrations the CV leads with. */
export const MIGRATIONS: Array<[from: string, to: string]> = [
  ['Webpack', 'Vite'],
  ['Bootstrap', 'Tailwind CSS v4'],
  ['jQuery / Razor', 'Vue.js'],
  ['Angular 8', 'Angular 15'],
];
