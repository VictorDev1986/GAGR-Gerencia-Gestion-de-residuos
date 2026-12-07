import { pool, withTransaction } from './db.js';
import { validateContracts } from './validation.js';

export async function getContracts() {
  const { rows } = await pool.query(
    `SELECT c.id, c.project, c.responsible,
            c.contract_end_date::text AS contract_end_date,
            c.planned_start_date::text AS planned_start_date,
            c.planned_end_date::text AS planned_end_date,
            c.week, c.priority, c.status, c.updated_at,
            COALESCE(
              json_agg(json_build_object('nombre', p.name, 'estado', p.status) ORDER BY p.position)
                FILTER (WHERE p.id IS NOT NULL),
              '[]'::json
            ) AS phases
       FROM schedule_contracts c
       LEFT JOIN schedule_phases p ON p.contract_id = c.id
      GROUP BY c.id
      ORDER BY c.position, c.id`,
  );
  const data = rows.map((row) => ({
    id: row.id,
    proyecto: row.project,
    responsable: row.responsible,
    fechaTerminacion: row.contract_end_date,
    fechaInicioPlaneada: row.planned_start_date,
    fechaFinPlaneada: row.planned_end_date,
    semana: row.week,
    prioridad: row.priority,
    estado: row.status,
    fases: row.phases,
  }));
  const updatedAt = rows.reduce((latest, row) => {
    const value = new Date(row.updated_at).getTime();
    return value > latest ? value : latest;
  }, 0);
  return { data, updatedAt: updatedAt ? new Date(updatedAt).toISOString() : null };
}

export async function replaceContracts(input) {
  const contracts = validateContracts(input);
  await withTransaction(async (client) => {
    for (const [position, contract] of contracts.entries()) {
      await client.query(
        `INSERT INTO schedule_contracts
           (id, project, responsible, contract_end_date, planned_start_date, planned_end_date,
            week, priority, status, position, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
         ON CONFLICT (id) DO UPDATE SET
           project = EXCLUDED.project,
           responsible = EXCLUDED.responsible,
           contract_end_date = EXCLUDED.contract_end_date,
           planned_start_date = EXCLUDED.planned_start_date,
           planned_end_date = EXCLUDED.planned_end_date,
           week = EXCLUDED.week,
           priority = EXCLUDED.priority,
           status = EXCLUDED.status,
           position = EXCLUDED.position,
           updated_at = NOW()`,
        [contract.id, contract.proyecto, contract.responsable, contract.fechaTerminacion,
          contract.fechaInicioPlaneada, contract.fechaFinPlaneada, contract.semana,
          contract.prioridad, contract.estado, position],
      );
      await client.query('DELETE FROM schedule_phases WHERE contract_id = $1', [contract.id]);
      for (const [phasePosition, phase] of contract.fases.entries()) {
        await client.query(
          `INSERT INTO schedule_phases (contract_id, name, status, position)
           VALUES ($1, $2, $3, $4)`,
          [contract.id, phase.nombre, phase.estado, phasePosition],
        );
      }
    }
    const ids = contracts.map((contract) => contract.id);
    if (ids.length) {
      await client.query('DELETE FROM schedule_contracts WHERE NOT (id = ANY($1::text[]))', [ids]);
    } else {
      await client.query('DELETE FROM schedule_contracts');
    }
  });
  return getContracts();
}
