export type Character = {
  id: number;
  name: string;
  source: string;
  wins: number;
  losses: number;
  elo: number;
};

export type EloData = {
  wins: number;
  losses: number;
  elo: number;
};
