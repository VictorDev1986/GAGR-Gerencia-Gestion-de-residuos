const PHASE_STATUSES = new Set(['Pendiente', 'En proceso', 'Completado', 'Bloqueado']);
const CONTRACT_STATUSES = new Set(['Pendiente', 'Pendiente de inicio', 'En proceso', 'Completado', 'Bloqueado']);
const PRIORITIES = new Set(['Alta', 'Media', 'Baja']);

function text(value, max, field, { required = false } = {}) {
  const result = String(value ?? '').trim();
  if (required && !result) throw new Error(`${field} es obligatorio.`);
  if (result.length > max) throw new Error(`${field} supera ${max} caracteres.`);
  return result;
}

function date(value, field) {
  if (value === null || value === undefined || value === '') return null;
  const result = String(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(`${result}T00:00:00Z`))) {
    throw new Error(`${field} no tiene formato YYYY-MM-DD.`);
  }
  return result;
}

export function validateContracts(input) {
  if (!Array.isArray(input)) throw new Error('contratos debe ser un arreglo.');
  if (input.length > 250) throw new Error('El cronograma supera el máximo de 250 contratos.');
  const ids = new Set();
  return input.map((item, contractIndex) => {
    const id = text(item?.id, 80, `contratos[${contractIndex}].id`, { required: true });
    if (ids.has(id)) throw new Error(`El contrato ${id} está repetido.`);
    ids.add(id);
    const phases = Array.isArray(item.fases) ? item.fases : [];
    if (phases.length > 100) throw new Error(`El contrato ${id} supera el máximo de fases.`);
    return {
      id,
      proyecto: text(item.proyecto, 240, `proyecto de ${id}`, { required: true }),
      responsable: text(item.responsable, 240, `responsable de ${id}`),
      fechaTerminacion: date(item.fechaTerminacion, `fechaTerminacion de ${id}`),
      fechaInicioPlaneada: date(item.fechaInicioPlaneada, `fechaInicioPlaneada de ${id}`),
      fechaFinPlaneada: date(item.fechaFinPlaneada, `fechaFinPlaneada de ${id}`),
      semana: Math.max(1, Math.min(520, Number.parseInt(item.semana, 10) || 1)),
      prioridad: PRIORITIES.has(item.prioridad) ? item.prioridad : 'Media',
      estado: CONTRACT_STATUSES.has(item.estado) ? item.estado : 'Pendiente',
      fases: phases.map((phase, phaseIndex) => ({
        nombre: text(phase?.nombre, 240, `fase ${phaseIndex + 1} de ${id}`, { required: true }),
        estado: PHASE_STATUSES.has(phase?.estado) ? phase.estado : 'Pendiente',
      })),
    };
  });
}
