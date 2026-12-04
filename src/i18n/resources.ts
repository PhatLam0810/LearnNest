import { common } from './dict/common';
import { shell } from './dict/shell';
import { auth } from './dict/auth';
import { home } from './dict/home';
import { ui } from './dict/ui';

import { comp } from './dict/comp';

import { learn } from './dict/learn';

import { study } from './dict/study';

import { page } from './dict/page';

import { misc } from './dict/misc';

// Mỗi khu một file dict/<khu>.ts xuất { vi, en } cùng kiểu.
const dicts = { common, shell, auth, home, ui, comp, learn, study, page, misc };

type Dicts = typeof dicts;
const pick = (l: 'vi' | 'en') =>
  Object.fromEntries(Object.entries(dicts).map(([k, d]) => [k, d[l]])) as {
    [K in keyof Dicts]: Dicts[K]['vi'];
  };

export const resources = { vi: pick('vi'), en: pick('en') };
