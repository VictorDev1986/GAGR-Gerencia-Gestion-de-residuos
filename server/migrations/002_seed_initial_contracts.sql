WITH initial_contracts (
  id, project, responsible, contract_end_date, planned_start_date,
  planned_end_date, week, priority, status, position
) AS (
  VALUES
    ('457-2025', 'UAESP', 'Gabriela Canal', DATE '2026-11-10', DATE '2026-09-21', DATE '2026-09-23', 1, 'Alta', 'En proceso', 0),
    ('3799', 'IDRD', 'Angie Totaitive / Geraldine Fonseca', DATE '2027-12-28', DATE '2026-09-24', DATE '2026-09-28', 1, 'Alta', 'Pendiente', 1),
    ('1475-2025', 'PTAR El Salitre', 'Ancizar Ramirez', DATE '2027-09-30', DATE '2026-09-29', DATE '2026-10-01', 2, 'Media', 'Pendiente', 2),
    ('185-2025', 'Desbuild Embajada', 'Rafael Eguiz Benitez', DATE '2027-04-30', DATE '2026-10-02', DATE '2026-10-05', 2, 'Media', 'Pendiente', 3),
    ('469-2024', 'RENOBO', 'Guillermo Trejos', DATE '2026-12-05', DATE '2026-10-06', DATE '2026-10-08', 3, 'Media', 'Pendiente', 4),
    ('736-2025', 'Fondo de desarrollo Local de Suba', 'Angie Alexandra Totaitive Beltran', DATE '2026-12-03', DATE '2026-10-09', DATE '2026-10-12', 3, 'Media', 'Pendiente', 5),
    ('2358-2025', 'Soacha', 'Jaime Tovar', DATE '2026-11-29', DATE '2026-10-13', DATE '2026-10-15', 4, 'Media', 'Pendiente', 6),
    ('1668-2024', 'Apoyo Labores Red Troncal EAAB', 'Ricardo Bermudez', DATE '2026-10-02', DATE '2026-10-16', DATE '2026-10-19', 4, 'Alta', 'Pendiente', 7),
    ('2949-2024', 'Soacha Gerenciamiento', 'Jaime Tovar', DATE '2026-11-30', DATE '2026-10-20', DATE '2026-10-22', 5, 'Media', 'Pendiente', 8),
    ('1561-2026', 'Idutaches', 'Juliana Pinzon', DATE '2026-12-31', DATE '2026-11-03', DATE '2026-11-05', 7, 'Media', 'Pendiente', 9),
    ('01-2025', 'Arboretto', 'Ricardo Bermudez', DATE '2026-12-31', DATE '2026-11-06', DATE '2026-11-09', 7, 'Media', 'Pendiente', 10),
    ('18', 'Maquinaria y mantenimiento GAGR', '', NULL, NULL, NULL, 8, 'Media', 'Pendiente', 11)
)
INSERT INTO schedule_contracts (
  id, project, responsible, contract_end_date, planned_start_date,
  planned_end_date, week, priority, status, position
)
SELECT * FROM initial_contracts
ON CONFLICT (id) DO NOTHING;

WITH phases (position, name) AS (
  VALUES
    (0, 'Levantamiento de requerimientos'),
    (1, 'Identificación de KPIs'),
    (2, 'Revisión de fuentes de datos'),
    (3, 'Análisis y perfilamiento de datos'),
    (4, 'Limpieza y transformación de datos / ETL'),
    (5, 'Modelado de datos'),
    (6, 'Construcción de medidas e indicadores'),
    (7, 'Diseño del tablero'),
    (8, 'Desarrollo de visualizaciones'),
    (9, 'Validación con responsable del contrato'),
    (10, 'Ajustes'),
    (11, 'Publicación y entrega')
), seeded_contracts (id) AS (
  VALUES
    ('457-2025'), ('3799'), ('1475-2025'), ('185-2025'),
    ('469-2024'), ('736-2025'), ('2358-2025'), ('1668-2024'),
    ('2949-2024'), ('1561-2026'), ('01-2025'), ('18')
)
INSERT INTO schedule_phases (contract_id, name, status, position)
SELECT
  contract.id,
  phase.name,
  CASE
    WHEN contract.id = '457-2025' AND phase.position <= 10 THEN 'Completado'
    WHEN contract.id = '3799' AND phase.position <= 2 THEN 'Completado'
    WHEN contract.id = '3799' AND phase.position = 3 THEN 'En proceso'
    ELSE 'Pendiente'
  END,
  phase.position
FROM seeded_contracts contract
CROSS JOIN phases phase
ON CONFLICT (contract_id, position) DO NOTHING;
