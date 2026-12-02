"use client";

import { useSyncExternalStore } from "react";

const SERVER_DATE = new Date(2026, 11, 2);
let clientDate: Date | null = null;

const subscribe = () => () => {};
const getServerSnapshot = () => SERVER_DATE;
const getSnapshot = () => (clientDate ??= new Date());

/** Devuelve la fecha actual en el cliente sin provocar desajustes de hidratación. */
export function useReferenceDate(): Date {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
