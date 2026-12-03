import type { Employee, Site, Shift, LogEntry } from "./types";

export const employees: Employee[] = [
  {id: "e1", name: "Eetu Esimerkki", weeklyHoursLimit: 40},
  {id: "e2", name: "Saku Siivooja", weeklyHoursLimit: 40},
  {id: "e3", name: "Laura Lakaisija", weeklyHoursLimit: 40},
  {id: "e4", name: "Taneli Työmyyrä", weeklyHoursLimit: 24},
  {id: "e5", name: "Aino Ahkeroija", weeklyHoursLimit: 40},
  {id: "e6", name: "Teppo Tyyppi", weeklyHoursLimit: 30},
];

export const sites: Site[] = [
    {id: "s1", name: "Kauppakeskus"},
    {id: "s2", name: "Toimistorakennus"},
    {id: "s3", name: "Kirkko"},
];

export const shifts: Shift[] = [
  // Ma
  { id: "sh1", siteId: "s1", employeeId: "e1", date: "2026-12-07", start: "06:00", end: "14:00" },
  { id: "sh2", siteId: "s2", employeeId: "e5", date: "2026-12-07", start: "06:00", end: "14:00" },
  { id: "sh3", siteId: "s3", employeeId: "e3", date: "2026-12-07", start: "06:00", end: "14:00" },
  { id: "sh4", siteId: "s1", employeeId: "e4", date: "2026-12-07", start: "06:00", end: "14:00" },

  // Ti
  { id: "sh5", siteId: "s1", employeeId: "e2", date: "2026-12-08", start: "06:00", end: "14:00" },
  { id: "sh6", siteId: "s2", employeeId: "e6", date: "2026-12-08", start: "14:00", end: "22:00" },
  { id: "sh7", siteId: "s3", employeeId: "e3", date: "2026-12-08", start: "06:00", end: "14:00" },

  // Ke
  { id: "sh8", siteId: "s2", employeeId: "e2", date: "2026-12-09", start: "06:00", end: "14:00" },
  { id: "sh9", siteId: "s3", employeeId: "e5", date: "2026-12-09", start: "06:00", end: "14:00" },
  { id: "sh10", siteId: "s3", employeeId: "e3", date: "2026-12-09", start: "06:00", end: "14:00" },

  // To
  { id: "sh11", siteId: "s3", employeeId: "e3", date: "2026-12-10", start: "06:00", end: "14:00" },
  { id: "sh12", siteId: "s2", employeeId: "e4", date: "2026-12-10", start: "12:00", end: "18:00" },
  { id: "sh13", siteId: "s1", employeeId: "e1", date: "2026-12-10", start: "06:00", end: "14:00" },

  // Pe
  { id: "sh14", siteId: "s2", employeeId: "e4", date: "2026-12-11", start: "06:00", end: "14:00" },
  { id: "sh15", siteId: "s1", employeeId: "e6", date: "2026-12-11", start: "06:00", end: "14:00" },
  { id: "sh16", siteId: "s1", employeeId: "e1", date: "2026-12-11", start: "06:00", end: "14:00" },
  { id: "sh17", siteId: "s3", employeeId: "e2", date: "2026-12-11", start: "14:00", end: "22:00" },

  // La
  { id: "sh18", siteId: "s1", employeeId: "e5", date: "2026-12-12", start: "06:00", end: "14:00" },
  { id: "sh19", siteId: "s2", employeeId: "e1", date: "2026-12-12", start: "06:00", end: "14:00" },
  { id: "sh20", siteId: "s3", employeeId: "e6", date: "2026-12-12", start: "14:00", end: "22:00" },

  // Su
  { id: "sh21", siteId: "s3", employeeId: "e2", date: "2026-12-13", start: "06:00", end: "14:00" },
  { id: "sh22", siteId: "s1", employeeId: "e5", date: "2026-12-13", start: "06:00", end: "14:00" },
];