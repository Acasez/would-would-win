export type Setting = {
  id: number;
  place: string;
  type: Type;
  rules?: string;
  time?: Time;
  distance?: number; //Meters
  equipment?: string;
  timeLimit?: string;
};

export type Time = "Day" | "Evening" | "Night";

export type Type = "Battle" | "Challenge" | "Race" | "Contest" | "Situation";
