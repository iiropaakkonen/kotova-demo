export type Employee = {
    id: string;
    name: string;
    weeklyHoursLimit: number;
};

export type Site = {
    id: string;
    name: string;
};

export type Shift = {
    id: string;
    siteId: string;
    employeeId: string;
    date: string;
    start: string;
    end: string;
};

export type LogEntry = {
  id: string;
  timestamp: string;
  shiftAId: string;
  shiftBId: string;
  employeeAId: string;
  employeeBId: string;
  overrideReason?: string;
  undone: boolean;
};