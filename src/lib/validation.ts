import type { Employee, Shift } from "./types";

export type SwapIssue = {
  severity: "error" | "warning";
  message: string;
};

export type SwapResult = {
  status: "ok" | "warning" | "error";
  issues: SwapIssue[];
};

//lepoaika vuorojen välissä, jota ei tulisi rikkoa
const MIN_REST_HOURS = 11;

//muutetaan päivä ja kloaika minuuteiksi, niin aikoja voi verrata
function toMinutes(date: string, time: string) {
  return new Date(`${date}T${time}:00Z`).getTime() / 60000;
}

const startOf = (s: Shift) => toMinutes(s.date, s.start);
const endOf = (s: Shift) => toMinutes(s.date, s.end);
const hoursOf = (s: Shift) => (endOf(s) - startOf(s)) / 60;

function shortDate(date: string) {
  const [, month, day] = date.split("-");
  return `${Number(day)}.${Number(month)}.`;
}

//tarkistaa työntekijän tilanteen vaihdon jälkeen, "menettää" vuoron outgoing ja saa vuoron incoming
function checkReceiver(
  employee: Employee,
  incoming: Shift,
  outgoing: Shift,
  shifts: Shift[]
): SwapIssue[] {
  const issues: SwapIssue[] = [];

  //työntekijän vuorot ilman outgoingia
  const remaining = shifts.filter(
    (s) => s.employeeId === employee.id && s.id !== outgoing.id
  );

  //vertaa muita vuoroja saapuvaan "incoming"-vuoroon
  for (const other of remaining) {
    //jos kumpikin vuoro alkaa ennen toisen päättymistä, on päällekkäisyys, eikä vuoronvaihto onnistu
    const overlaps =
      startOf(incoming) < endOf(other) && startOf(other) < endOf(incoming);

    //esittää virheen, jos päällekäisyys löytyy
    if (overlaps) {
      issues.push({
        severity: "error",
        message: `${employee.name}: vuoro menisi päällekkäin vuoron ${shortDate(other.date)} ${other.start}–${other.end} kanssa.`,
      });
      continue;
    }

    //katsotaan, kumpi vuoro on ensin
    const gapHours =
      startOf(incoming) >= endOf(other)
        ? (startOf(incoming) - endOf(other)) / 60
        : (startOf(other) - endOf(incoming)) / 60;

    //lepoajan tarkistus työntekijän vuorojen välillä, ei anna suoraa virhettä vaan varoituksen, jonka työnantaja/johtaja voi ylikirjoittaa
    if (gapHours < MIN_REST_HOURS) {
      issues.push({
        severity: "warning",
        message: `${employee.name}: lepoaika vuoron ${shortDate(other.date)} ${other.start}–${other.end} kanssa olisi vain ${gapHours} h (vaatimus ${MIN_REST_HOURS} h).`,
      });
    }
  }

  //työntekijän viikon tunnit
  const totalHours =
    remaining.reduce((sum, s) => sum + hoursOf(s), 0) + hoursOf(incoming);

  //tarkistaa työntekijän sopimuksen viikkotunnit ja antaa varoituksen, jos tuleva vuoro ylittäisi ne
  if (totalHours > employee.weeklyHoursLimit) {
    issues.push({
      severity: "warning",
      message: `${employee.name}: viikkotunnit olisivat ${totalHours} h, raja on ${employee.weeklyHoursLimit} h.`,
    });
  }

  return issues;
}

export function validateSwap(
  shiftA: Shift,
  shiftB: Shift,
  employees: Employee[],
  shifts: Shift[]
): SwapResult {
  const employeeA = employees.find((e) => e.id === shiftA.employeeId);
  const employeeB = employees.find((e) => e.id === shiftB.employeeId);

  if (!employeeA || !employeeB) {
    return {
      status: "error",
      issues: [{ severity: "error", message: "Työntekijää ei löytynyt." }],
    };
  }
  //saman työntekijän vuoroja ei voi vaihtaa keskenään
  if (employeeA.id === employeeB.id) {
    return {
      status: "error",
      issues: [
        {
          severity: "error",
          message: "Vuorot kuuluvat samalle työntekijälle.",
        },
      ],
    };
  }

  //checkReceiver kummallekin työntekijälle ja mahd. nousseet ongelmat listaan
  const issues = [
    ...checkReceiver(employeeA, shiftB, shiftA, shifts),
    ...checkReceiver(employeeB, shiftA, shiftB, shifts),
  ];

  //tarkistaa listan sisällön virheet ja varoitukset
  const status = issues.some((i) => i.severity === "error")
    //jos löytyy yksikin virhe, palautetaan virhestatus
    ? "error"
    //jos löytyy vain varoituksia, palautetaan varoitusstatus ja jos ei mitään, ok-status
    : issues.length > 0
      ? "warning"
      : "ok";

  return { status, issues };
}