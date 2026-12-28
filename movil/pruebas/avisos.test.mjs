import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIAS, proximosAvisos } from '../src/avisos.mjs';

const ahora = new Date(2026, 11, 23, 12, 0);
const estado = (remH, log = []) => ({ profile: { remH }, log });

test('sin hora elegida no hay avisos', () => {
  for (const h of [null, undefined, '', 25]) assert.deepEqual(proximosAvisos(estado(h), ahora), []);
  assert.deepEqual(proximosAvisos({ profile: null, log: [] }, ahora), []);
  assert.deepEqual(proximosAvisos(null, ahora), []);
});

test('si la hora aún no ha pasado, empieza hoy', () => {
  const a = proximosAvisos(estado(19), ahora);
  assert.equal(a.length, DIAS);
  assert.equal(a[0].schedule.at.getTime(), new Date(2026, 11, 23, 19).getTime());
});

test('si ya ha pasado, empieza mañana', () => {
  assert.equal(proximosAvisos(estado(8), ahora)[0].schedule.at.getDate(), 24);
});

test('si ya ha entrenado hoy, no avisa hoy', () => {
  const log = [{ kind: 'session', ts: ahora.getTime() - 3600e3 }];
  assert.equal(proximosAvisos(estado(19, log), ahora)[0].schedule.at.getDate(), 24);
});

test('una prueba sola no cuenta como entrenamiento', () => {
  const log = [{ kind: 'trial', ts: ahora.getTime() - 3600e3 }];
  assert.equal(proximosAvisos(estado(19, log), ahora)[0].schedule.at.getDate(), 23);
});

test('los identificadores no se repiten', () => {
  assert.equal(new Set(proximosAvisos(estado(19), ahora).map((x) => x.id)).size, DIAS);
});
