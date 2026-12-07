import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContracts } from '../src/validation.js';

test('normaliza un contrato válido', () => {
  const [contract] = validateContracts([{ id: '457-2025', proyecto: 'UAESP', semana: 1, fases: [] }]);
  assert.equal(contract.id, '457-2025');
  assert.equal(contract.prioridad, 'Media');
  assert.deepEqual(contract.fases, []);
});

test('rechaza identificadores repetidos', () => {
  assert.throws(
    () => validateContracts([
      { id: '1', proyecto: 'A' },
      { id: '1', proyecto: 'B' },
    ]),
    /repetido/,
  );
});

test('rechaza fechas con formato inválido', () => {
  assert.throws(
    () => validateContracts([{ id: '1', proyecto: 'A', fechaTerminacion: '04/12/2026' }]),
    /YYYY-MM-DD/,
  );
});
