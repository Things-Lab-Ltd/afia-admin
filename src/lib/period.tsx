"use client";

import { createContext, useContext, useEffect, useState } from "react";

// The period every analytics page shows: the last 7, 30, 90 or 365 days (Enugu days).
export const PERIODS = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
  { value: 365, label: "12 months" },
] as const;

const PeriodContext = createContext<{ days: number; setDays: (d: number) => void }>({ days: 30, setDays: () => {} });

export function PeriodProvider({ children }: { children: React.ReactNode }) {
  const [days, setDaysState] = useState(30);
  useEffect(() => {
    const saved = Number(localStorage.getItem("afia-admin.days"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser
    if (PERIODS.some((p) => p.value === saved)) setDaysState(saved);
  }, []);
  const setDays = (d: number) => {
    setDaysState(d);
    localStorage.setItem("afia-admin.days", String(d));
  };
  return <PeriodContext.Provider value={{ days, setDays }}>{children}</PeriodContext.Provider>;
}

export const usePeriod = () => useContext(PeriodContext);
