// Laden und Speichern des Turniers – Supabase oder (ohne config) localStorage zum lokalen Testen.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const testmodus = !SUPABASE_URL;
const LOKAL = 'bierpong-turnier';

function kopf() {
  const h = { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (SUPABASE_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPABASE_KEY}`; // alte "anon"-Schlüssel sind JWTs
  return h;
}

async function anfrage(pfad, optionen = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${pfad}`, { headers: kopf(), cache: 'no-store', ...optionen });
  const text = await r.text();
  const daten = text ? JSON.parse(text) : null;
  if (!r.ok) throw new Error(daten?.message || `Serverfehler ${r.status}`);
  return daten;
}

/** Turnier oder null, wenn noch keins angelegt ist. */
export async function laden() {
  if (testmodus) return JSON.parse(localStorage.getItem(LOKAL) || 'null');
  const [zeile] = await anfrage('turnier?id=eq.1&select=daten');
  return zeile?.daten?.teams ? zeile.daten : null;
}

export async function speichern(pin, turnier) {
  if (testmodus) return localStorage.setItem(LOKAL, JSON.stringify(turnier));
  await anfrage('rpc/speichern', { method: 'POST', body: JSON.stringify({ p_pin: pin, p_daten: turnier }) });
}

export async function pinPruefen(pin) {
  if (testmodus) return true; // shortcut: im Testmodus gibt es keine PIN, nur für lokales Ausprobieren gedacht
  return anfrage('rpc/pin_pruefen', { method: 'POST', body: JSON.stringify({ p_pin: pin }) });
}
