export type Setting = {
  id: number;
  name: string;
  rules?: string;
  time?: Time;
  type: Type;
  distance?: number;
  equipment?: string;
  timeLimit: string;
};

export type Time = "Day" | "Evening" | "Night";

export type Type = "Battle" | "Challenge" | "Race" | "Contest" | "Situation";
