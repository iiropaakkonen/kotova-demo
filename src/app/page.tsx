"use client";

import { useState , useEffect } from "react";
import { employees, sites, shifts as initialShifts } from "@/lib/spoofData";
import type { Shift, LogEntry } from "@/lib/types";
import { validateSwap } from "@/lib/validation";

//JavaScript laittaa sunnuntain aina ensin? pitää siis olla tässä järjestyksessä
const WEEKDAYS = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];

//helpottaa näyttämään päivät vuoroissa
function formatDay(date: string) {
  const d = new Date(date + "T00:00:00");
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`;
}

function describeShift(shift: Shift) {
  const employee = employees.find((e) => e.id === shift.employeeId);
  const site = sites.find((s) => s.id === shift.siteId);
  return `${employee?.name}, ${formatDay(shift.date)} ${shift.start}-${shift.end}, ${site?.name}`;
}

export default function Home() {
  const [shifts, setShifts] = useState(initialShifts);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [reason, setReason] = useState("");
  const [loaded, setLoaded] = useState(false);

/* eslint-disable react-hooks/set-state-in-effect */
//^^ tämä siksi, että localStorage on vain selaimessa ja luemme datan kun sivu on renderöity 
  useEffect(() => {
    try {
      const saved = localStorage.getItem("kotova-demo");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.shifts) && Array.isArray(data.log)) {
          setShifts(data.shifts);
          setLog(data.log);
        }
      }
    } catch {
      //ei mitään, koska voidaan jatkaa alkudatalla
    }
    setLoaded(true);
  }, []);
/* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if(!loaded) return;
    try {
      localStorage.setItem("kotova-demo", JSON.stringify({shifts, log}));
    } catch {
      //ei mitään
    }
  }, [shifts, log, loaded]);

  //nollaa kaikki useStatet.
  function handleReset() {
    setShifts(initialShifts);
    setLog([]);
    setSelectedIds([]);
    setReason("");
  }

  function handleSelect(shiftId: string) {
    setSelectedIds((current) => {
      if (current.includes(shiftId)) return current.filter((id) => id !== shiftId);
      if (current.length === 2) return [shiftId];
      return [...current, shiftId];
    });
  }

  const shiftA = shifts.find((s) => s.id === selectedIds[0]);
  const shiftB = shifts.find((s) => s.id === selectedIds[1]);
  const swapResult = shiftA && shiftB ? validateSwap(shiftA, shiftB, employees, shifts) : null;
  const canSwap = swapResult !== null && swapResult.status !== "error";
  const needsReason = swapResult?.status === "warning";
  const canConfirm = canSwap && (!needsReason || reason.trim().length > 0);

  function handleSwap() {
    if (!shiftA || !shiftB || !canConfirm) return;

    setShifts((current) =>
      current.map((s) => {
        if (s.id === shiftA.id) return { ...s, employeeId: shiftB.employeeId };
        if (s.id === shiftB.id) return { ...s, employeeId: shiftA.employeeId };
        return s;
      })
    );

    setLog((current) => [
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        shiftAId: shiftA.id,
        shiftBId: shiftB.id,
        employeeAId: shiftA.employeeId,
        employeeBId: shiftB.employeeId,
        overrideReason: needsReason ? reason.trim() : undefined,
        undone: false,
      },
      ...current,
    ]);

    setSelectedIds([]);
    setReason("");
  }

  function handleUndo(entry: LogEntry) {
    setShifts((current) =>
      current.map((s) => {
        if (s.id === entry.shiftAId) return { ...s, employeeId: entry.employeeAId };
        if (s.id === entry.shiftBId) return { ...s, employeeId: entry.employeeBId };
        return s;
      })
    );

    setLog((current) =>
      current.map((e) => (e.id === entry.id ? { ...e, undone: true } : e))
    );
  }

  //vuorojen pvm
  const dates = Array.from(new Set(shifts.map((s) => s.date))).sort();

  return (
    <main className="p-4 bg-gray-200">
      <h1 className="mb-1 text-2xl font-bold text-gray-600">Vuoronvaihto</h1>
      <p className="mb-6 text-sm text-gray-600">Viikon 50 vuorot</p>

      <button
        onClick={handleReset}
        className="mb-4 rounded border border-black px-3 py-1 text-sm text-gray-700"
        > Nollaa demo
        </button>

      <div className="mb-4 rounded border border-black p-3 text-sm">
        <h2 className="mb-2 font-semibold text-gray-600">Vaihdettavat vuorot</h2>
        <p className="text-gray-600">A: {shiftA ? describeShift(shiftA) : "ei valittu"}</p>
        <p className="text-gray-600">B: {shiftB ? describeShift(shiftB) : "ei valittu"}</p>

        {swapResult && (
          <div className="mt-3 space-y-1 text-gray-700">
            {swapResult.status === "ok" && <p>Vaihto onnistuu.</p>}
            {swapResult.issues.map((issue, i) => (
              <p
                key={i}
                className={issue.severity === "error" ? "font-semibold" : ""}
              >
                {issue.severity === "error" ? "Estetty: " : "Varoitus: "}
                {issue.message}
              </p>
            ))}
          </div>
        )}

        {needsReason && (
          <div className="mt-3">
            <label className="mb-1 block text-gray-700" htmlFor="reason">
              Perustelu varoituksen ohittamiselle
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="w-full rounded border border-black p-2 text-gray-700"
            />
          </div>
        )}

        <button
          onClick={handleSwap}
          disabled={!canConfirm}
          className="mt-3 rounded bg-green-600 px-4 py-2 text-white disabled:opacity-40 disabled:bg-black"
        >
          Vahvista vaihto
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-225 border-collapse text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 border border-black bg-gray-300 p-2 text-left text-gray-600">
                Työntekijä
              </th>
              {/* Päivämäärät riviin ylös */}
              {dates.map((date) => (
                <th
                  key={date}
                  className="border border-black bg-gray-300 p-2 text-left text-gray-600"
                >
                  {formatDay(date)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* työntekijät ylhäältä alas vasemmalle */}
            {employees.map((employee) => (
              <tr key={employee.id}>
                <th className="sticky left-0 border border-black bg-gray-100 p-2 text-left font-medium text-black">
                  {employee.name}
                </th>
                {/* työntekijärivin sisällä työntekijän jokainen vuoro mapataan oikealle päivälle, vapaapäivät tyhjinä soluina*/}
                {dates.map((date) => {
                  const dayShifts = shifts
                    .filter(
                      (s) => s.employeeId === employee.id && s.date === date
                    )
                    .sort((a, b) => a.start.localeCompare(b.start));

                  return (
                    <td
                      key={date}
                      className="border border-gray-300 p-1 align-top bg-amber-50"
                    >
                      {dayShifts.map((shift) => {
                        const site = sites.find((s) => s.id === shift.siteId);
                        return (
                          <button
                            key={shift.id}
                            onClick={() => handleSelect(shift.id)}
                            className={`w-full rounded p-2 text-left text-black ${selectedIds.includes(shift.id)
                               ? "bg-yellow-300 ring-2 ring-black"
                               : "bg-green-200"
                              }`}
                          >
                            <div className="font-medium">
                              {shift.start}–{shift.end}
                            </div>
                            <div className="text-xs text-gray-700">
                              {site?.name}
                            </div>
                          </button>
                        );
                      })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/*Vaihtoloki tästä eteenpäin */}
      <div className="mt-4 rounded border border-black p-3 text-sm text-gray-700">
        <h2 className="mb-2 font-semibold text-gray-600">Loki</h2>
        {log.length === 0 && <p>Ei vaihtoja vielä.</p>}
        <ul className="space-y-2">
          {log.map((entry) => {
            const nameA = employees.find((e) => e.id === entry.employeeAId)?.name;
            const nameB = employees.find((e) => e.id === entry.employeeBId)?.name;

            //vuoron voi perua vain, jos ne se on yhä vaihdon jälkeisellä omistajalla (ei voi perua jos joku on vaihtanut sen eteenpäin)
            const currentA = shifts.find((s) => s.id === entry.shiftAId);
            const currentB = shifts.find((s) => s.id === entry.shiftBId);
            const canUndo =
              !entry.undone &&
              currentA?.employeeId === entry.employeeBId &&
              currentB?.employeeId === entry.employeeAId;

            return (
              <li key={entry.id} className={entry.undone ? "opacity-50" : ""}>
                <p>
                  {new Date(entry.timestamp).toLocaleString("fi-FI")}: {nameA} ja{" "}
                  {nameB} vaihtoivat vuoroja.
                  {entry.undone && " (Peruttu)"}
                </p>
                {entry.overrideReason && <p>Perustelu: {entry.overrideReason}</p>}
                {!entry.undone && (
                  <button
                    onClick={() => handleUndo(entry)}
                    disabled={!canUndo}
                    className="mt-1 rounded border border-black px-2 py-1 disabled:opacity-40"
                  >
                    Peru vaihto
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}