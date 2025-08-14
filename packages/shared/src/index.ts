export type Player = {
  id: number;
  firstName: string;
  lastName: string;
  number?: number;
  positions: string[];
  throws?: string;
  bats?: string;
};

export type Volunteer = {
  id: number;
  name: string;
  email?: string;
  phone?: string;
};

export type RoleSignup = {
  id: number;
  role: string;
  volunteerId?: number | null;
  gameId?: number | null;
  practiceId?: number | null;
};

export type Drill = {
  id: number;
  title: string;
  description?: string;
  duration?: number;
};

export type PracticePlanDrill = {
  id: number;
  drillId: number;
  order: number;
  drill?: Drill;
};

export type PracticePlan = {
  id: number;
  title: string;
  date: string;
  drills: PracticePlanDrill[];
};
