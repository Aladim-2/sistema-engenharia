'use client'

import { useState } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { executarAuditoriaCompleta, RelatorioAuditoria, AuditoriaItem } from '../../lib/services/auditoriaProducaoService'
import { gerarRelatorioAuditoriaPDF } from '../../lib/auditoriaProducaoPDFGenerator'

export default function AuditoriaProducao() {
  const [relatorio, setRelatorio] = useState<RelatorioAuditoria | null>(null)
  const [executando, setExecutando] = useState(false)

  const executarAuditoria = () => {
    setExecutando(true)
    try {
      const resultado = executarAuditoriaCompleta()
      setRelatorio(resultado)
    } catch (error: any) {
      console.error('Erro ao executar auditoria:', error)
      alert(`Erro ao executar auditoria: ${error.message}`)
    } finally {
      setExecutando(false)
    }
  }

  const gerarRelatorioPDF = () => {
    if (relatorio) {
      gerarRelatorioAuditoriaPDF(relatorio)
    }
  }

  const getStatusColor = (status: AuditoriaItem['status']) => {
    switch (status) {
      case 'ok':
        return '#22c55e'
      case 'erro':
        return '#ef4444'
      case 'aviso':
        return '#f59e0b'
      case 'nao-implementado':
        return '#64748b'
      default:
        return '#64748b'
    }
  }

  const getStatusIcon = (status: AuditoriaItem['status']) => {
    switch (status) {
      case 'ok':
        return '✅'
      case 'erro':
        return '❌'
      case 'aviso':
        return '⚠️'
      case 'nao-implementado':
        return '⏸️'
      default:
        return '❓'
    }
  }

  return (
    <LayoutComMenu>
      <main
        style={{
          flex: 1,
          padding: '32px',
          backgroundColor: '#0f172a',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            🔍 Auditoria de Produção
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Varredura Completa, Correção e Validação Final do Sistema
          </p>
        </div>

        {/* Botão de Execução */}
        <div
          style={{
            padding: '24px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px' }}>
                Executar Auditoria Completa
              </h2>
              <p style={{ fontSize: '14px', color: '#94a3b8' }}>
                Valida todas as abas, funcionalidades, PDFs, validações e conformidade legal
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={executarAuditoria}
                disabled={executando}
                style={{
                  padding: '12px 24px',
                  backgroundColor: executando ? '#64748b' : '#3b82f6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: executando ? 'not-allowed' : 'pointer',
                }}
              >
                {executando ? '⏳ Executando...' : '🚀 Executar Auditoria'}
              </button>
              {relatorio && (
                <button
                  onClick={gerarRelatorioPDF}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#22c55e',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  📄 Gerar Relatório PDF
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Resumo */}
        {relatorio && (
          <>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Resumo da Auditoria</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#22c55e' }}>{relatorio.itensOk}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Itens OK</div>
                </div>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>{relatorio.itensErro}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Erros</div>
                </div>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{relatorio.itensAviso}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Avisos</div>
                </div>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64748b' }}>
                    {relatorio.itensNaoImplementado}
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Não Implementados</div>
                </div>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>{relatorio.totalItens}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total Verificado</div>
                </div>
              </div>

              {/* Status do Sistema */}
              <div
                style={{
                  marginTop: '24px',
                  padding: '20px',
                  backgroundColor: relatorio.sistemaApto ? '#1e3a8a' : '#7f1d1d',
                  border: `2px solid ${relatorio.sistemaApto ? '#22c55e' : '#ef4444'}`,
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                {relatorio.sistemaApto ? (
                  <>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#22c55e', marginBottom: '8px' }}>
                      ✅ SISTEMA APTO PARA PRODUÇÃO
                    </div>
                    <p style={{ fontSize: '14px', color: '#cbd5e1' }}>
                      Todas as validações passaram. O sistema está pronto para uso em produção.
                    </p>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444', marginBottom: '8px' }}>
                      ❌ SISTEMA NÃO APTO PARA PRODUÇÃO
                    </div>
                    <p style={{ fontSize: '14px', color: '#fca5a5' }}>
                      Foram encontrados erros ou itens não implementados. Corrija antes de prosseguir.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Detalhamento */}
            <div
              style={{
                padding: '24px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
                Detalhamento por Categoria
              </h2>
              <div style={{ display: 'grid', gap: '12px' }}>
                {Object.entries(
                  relatorio.itens.reduce((acc, item) => {
                    if (!acc[item.categoria]) {
                      acc[item.categoria] = []
                    }
                    acc[item.categoria].push(item)
                    return acc
                  }, {} as Record<string, AuditoriaItem[]>)
                ).map(([categoria, itens]) => (
                  <div key={categoria} style={{ marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                      {categoria}
                    </h3>
                    <div style={{ display: 'grid', gap: '8px' }}>
                      {itens.map((item, index) => (
                        <div
                          key={index}
                          style={{
                            padding: '12px',
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'start',
                            gap: '12px',
                          }}
                        >
                          <span style={{ fontSize: '20px' }}>{getStatusIcon(item.status)}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>
                              {item.item}
                            </div>
                            <div style={{ fontSize: '12px', color: '#94a3b8' }}>{item.mensagem}</div>
                            {item.correcao && (
                              <div style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px' }}>
                                <strong>Correção:</strong> {item.correcao}
                              </div>
                            )}
                          </div>
                          <span
                            style={{
                              padding: '4px 8px',
                              backgroundColor: getStatusColor(item.status),
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 'bold',
                              color: '#ffffff',
                            }}
                          >
                            {item.status.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {!relatorio && !executando && (
          <div
            style={{
              padding: '48px',
              backgroundColor: '#020617',
              border: '1px dashed #334155',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              Clique em "Executar Auditoria" para iniciar a varredura completa do sistema.
            </p>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}




