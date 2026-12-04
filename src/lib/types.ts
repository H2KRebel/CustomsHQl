export type RoleMap = Record<string, string[]>;

export interface Unit {
  one: string;
  many: string;
}

export interface Game {
  name: string;
  teamSize: number;
  unit?: Unit;
  comps?: boolean;
  icons?: boolean;
  compPresets?: string[];
  roles: RoleMap;
}

export type TeamNumber = 1 | 2;

export type Assignments = Record<string, TeamNumber>;

export type PlayerBans = Record<string, string[]>;

export type Comp = Record<string, number>;

export interface TeamComp {
  choice: string;
  custom: number[];
}

export interface Pick {
  name: string;
  role: string | null;
  hero: string | null;
  rolled?: boolean;
  rollId?: number;
}

export interface Roll {
  id: number;
  teams: Pick[][];
  drawnComps?: (string | null)[];
  heroesId?: number | null;
}
