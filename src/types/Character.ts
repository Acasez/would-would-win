export interface Character {
  id: number;
  name: string;
  source: string;
  wins: number;
  losses: number;
  elo: number;
}

export interface EloData {
  wins: number;
  losses: number;
  elo: number;
}
