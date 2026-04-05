const { query } = require('../config/database');

async function getDashboardSummary() {
  const totalsResult = await query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'pendente')::int AS pendentes,
      COUNT(*) FILTER (WHERE status = 'andamento')::int AS em_andamento,
      COUNT(*) FILTER (WHERE status = 'finalizado')::int AS finalizados,
      COUNT(*) FILTER (WHERE criado_em >= CURRENT_DATE)::int AS criadas_hoje
    FROM ocorrencias
  `);

  const responseTimeResult = await query(`
    SELECT
      COALESCE(
        ROUND(
          AVG(EXTRACT(EPOCH FROM (primeiro_atendimento - criado_em)) / 60)::numeric,
          1
        ),
        0
      )::float8 AS tempo_medio_primeiro_atendimento_minutos
    FROM (
      SELECT
        o.id,
        o.criado_em,
        MIN(h.criado_em) FILTER (WHERE h.status_novo = 'andamento') AS primeiro_atendimento
      FROM ocorrencias o
      LEFT JOIN ocorrencia_historico h ON h.ocorrencia_id = o.id
      GROUP BY o.id, o.criado_em
    ) base
    WHERE primeiro_atendimento IS NOT NULL
  `);

  const typeResult = await query(`
    SELECT tipo, COUNT(*)::int AS total
    FROM ocorrencias
    GROUP BY tipo
    ORDER BY total DESC, tipo ASC
    LIMIT 5
  `);

  const totals = totalsResult.rows[0];

  return {
    totais: {
      total: totals.total,
      pendentes: totals.pendentes,
      emAndamento: totals.em_andamento,
      finalizados: totals.finalizados,
      criadasHoje: totals.criadas_hoje,
    },
    tempoMedioPrimeiroAtendimentoMinutos:
      responseTimeResult.rows[0].tempo_medio_primeiro_atendimento_minutos,
    volumePorTipo: typeResult.rows.map((row) => ({
      tipo: row.tipo,
      total: row.total,
    })),
  };
}

module.exports = {
  getDashboardSummary,
};
