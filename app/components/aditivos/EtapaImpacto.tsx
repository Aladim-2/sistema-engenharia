'use client'

import { Aditivo } from '../../lib/types'

interface EtapaImpactoProps {
  aditivo: Aditivo
  onUpdate: (updates: Partial<Aditivo>) => void
}

export function EtapaImpacto({ aditivo, onUpdate }: EtapaImpactoProps) {
  const impacto = aditivo.impacto || {}

  const atualizarImpacto = (updates: Partial<typeof impacto>) => {
    onUpdate({ impacto: { ...impacto, ...updates } })
  }

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>4. Impacto</h2>
      
      <div style={{ display: 'grid', gap: '24px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            IMPACTO EM PRAZO (DIAS)
          </label>
          <input
            type="number"
            min="0"
            value={impacto.prazoDias || ''}
            onChange={(e) => atualizarImpacto({ prazoDias: e.target.value ? parseInt(e.target.value) : undefined })}
            placeholder="Ex: 30"
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            IMPACTO FINANCEIRO
          </label>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              marginBottom: '12px',
            }}
          >
            <p style={{ fontSize: '12px', color: '#fca5a5', marginBottom: '12px' }}>
              ⚠️ ATENÇÃO: O impacto financeiro NÃO pode ser calculado automaticamente pelo sistema.
              <br />
              O valor deve ser importado de documento oficial ou inserido manualmente com origem documental explícita.
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                  Valor (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={impacto.impactoFinanceiro?.valor || ''}
                  onChange={(e) =>
                    atualizarImpacto({
                      impactoFinanceiro: {
                        valor: e.target.value ? parseFloat(e.target.value) : 0,
                        origem: impacto.impactoFinanceiro?.origem || 'manual',
                        documentoOrigem: impacto.impactoFinanceiro?.documentoOrigem,
                      },
                    })
                  }
                  placeholder="0,00"
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                  Origem do Valor
                </label>
                <select
                  value={impacto.impactoFinanceiro?.origem || 'manual'}
                  onChange={(e) =>
                    atualizarImpacto({
                      impactoFinanceiro: {
                        valor: impacto.impactoFinanceiro?.valor || 0,
                        origem: e.target.value as 'importado' | 'anexado' | 'manual',
                        documentoOrigem: impacto.impactoFinanceiro?.documentoOrigem,
                      },
                    })
                  }
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                >
                  <option value="importado">Importado de Planilha</option>
                  <option value="anexado">Anexado em Documento</option>
                  <option value="manual">Inserido Manualmente</option>
                </select>
              </div>
              {impacto.impactoFinanceiro?.origem !== 'manual' && (
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                    Documento de Origem
                  </label>
                  <input
                    type="text"
                    value={impacto.impactoFinanceiro?.documentoOrigem || ''}
                    onChange={(e) =>
                      atualizarImpacto({
                        impactoFinanceiro: {
                          valor: impacto.impactoFinanceiro?.valor || 0,
                          origem: impacto.impactoFinanceiro?.origem || 'manual',
                          documentoOrigem: e.target.value,
                        },
                      })
                    }
                    placeholder="Nome do documento de origem"
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            CLÁUSULAS CONTRATUAIS AFETADAS
          </label>
          <textarea
            value={impacto.clausulasAfetadas?.join('\n') || ''}
            onChange={(e) =>
              atualizarImpacto({
                clausulasAfetadas: e.target.value
                  .split('\n')
                  .map((c) => c.trim())
                  .filter((c) => c.length > 0),
              })
            }
            placeholder="Liste as cláusulas afetadas, uma por linha. Ex:&#10;Cláusula 5.2 - Prazo de Execução&#10;Cláusula 8.1 - Valor Contratual"
            rows={4}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              resize: 'vertical',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            OBSERVAÇÕES
          </label>
          <textarea
            value={impacto.observacoes || ''}
            onChange={(e) => atualizarImpacto({ observacoes: e.target.value })}
            placeholder="Observações adicionais sobre o impacto"
            rows={4}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              resize: 'vertical',
            }}
          />
        </div>
      </div>
    </div>
  )
}




