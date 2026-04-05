UPDATE ocorrencias
SET status = 'pendente'
WHERE status IS NULL;

UPDATE ocorrencias
SET criado_em = CURRENT_TIMESTAMP
WHERE criado_em IS NULL;

ALTER TABLE ocorrencias
ALTER COLUMN status SET DEFAULT 'pendente';

ALTER TABLE ocorrencias
ALTER COLUMN status SET NOT NULL;

ALTER TABLE ocorrencias
ALTER COLUMN criado_em SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE ocorrencias
ALTER COLUMN criado_em SET NOT NULL;

ALTER TABLE ocorrencias
DROP CONSTRAINT IF EXISTS ocorrencias_status_check;

ALTER TABLE ocorrencias
ADD CONSTRAINT ocorrencias_status_check
CHECK (status IN ('pendente', 'andamento', 'finalizado'));

CREATE TABLE IF NOT EXISTS ocorrencia_historico (
  id SERIAL PRIMARY KEY,
  ocorrencia_id INTEGER NOT NULL REFERENCES ocorrencias(id) ON DELETE CASCADE,
  acao VARCHAR(50) NOT NULL,
  status_anterior VARCHAR(20),
  status_novo VARCHAR(20) NOT NULL,
  observacao TEXT,
  ator_role VARCHAR(30) NOT NULL,
  ator_nome VARCHAR(120),
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ocorrencias_status_criado_em
ON ocorrencias (status, criado_em DESC);

CREATE INDEX IF NOT EXISTS idx_ocorrencias_criado_em
ON ocorrencias (criado_em DESC);

CREATE INDEX IF NOT EXISTS idx_ocorrencia_historico_ocorrencia_criado_em
ON ocorrencia_historico (ocorrencia_id, criado_em ASC);
