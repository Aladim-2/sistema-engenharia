'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { executarVarreduraCompleta, RelatorioValidacao, ValidacaoAba } from '../../lib/services/validacaoSistemaService'
import { gerarRelatorioValidacaoPDF } from '../../lib/relatorioValidacaoPDFGenerator'

export default function ValidacaoSistema() {
  const [relatorio, setRelatorio] = useState<RelatorioValidacao | null>(null)
  const [executando, setExecutando] = useState(false)
  const [abaSelecionada, setAbaSelecionada] = useState<string | null>(null)

  const executarValidacao = async () => {
    setExecutando(true)
    try {
      const resultado = await executarVarreduraCompleta()
      setRelatorio(resultado)
    } catch (error: any) {
      console.error('Erro ao executar validação:', error)
      alert(`Erro ao executar validação: ${error.message}`)
    } finally {
      setExecutando(false)
    }
  }

  const gerarRelatorioPDF = () => {
    if (relatorio) {
      gerarRelatorioValidacaoPDF(relatorio)
    }
  }

  const getStatusColor = (status: ValidacaoAba['status']) => {
    switch (status) {
      case 'funcional':
        return '#22c55e'
      case 'funcional-com-ressalva':
        return '#f59e0b'
      case 'nao-funcional':
        return '#ef4444'
      case 'nao-encontrada':
        return '#64748b'
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: ValidacaoAba['status']) => {
    switch (status) {
      case 'funcional':
        return '✅ Funcional'
      case 'funcional-com-ressalva':
        return '⚠️ Funcional com Ressalva'
      case 'nao-funcional':
        return '❌ Não Funcional'
      case 'nao-encontrada':
        return '🔍 Não Encontrada'
      default:
        return '❓ Desconhecido'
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
            🔍 Validação do Sistema
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Varredura Completa, Correção e Validação do Menu Principal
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
                Executar Varredura Completa
              </h2>
              <p style={{ fontSize: '14px', color: '#94a3b8' }}>
                Verifica todas as abas do menu, identifica erros técnicos, funcionais e legais
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={executarValidacao}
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
                {executando ? '⏳ Executando...' : '🚀 Executar Varredura'}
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
          <div
            style={{
              padding: '24px',
              backgroundColor: '#020617',
              border: '1px solid #334155',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Resumo da Validação</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#22c55e' }}>
                  {relatorio.abasFuncionais}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Funcionais</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>
                  {relatorio.abasComRessalva}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Com Ressalva</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>
                  {relatorio.abasNaoFuncionais}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Não Funcionais</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#64748b' }}>
                  {relatorio.abasNaoEncontradas}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Não Encontradas</div>
              </div>
              <div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ef4444' }}>
                  {relatorio.errosCriticos}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Erros Críticos</div>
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
                    Todas as abas foram validadas e estão funcionais. O sistema está pronto para uso em produção.
                  </p>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444', marginBottom: '8px' }}>
                    ❌ SISTEMA NÃO APTO PARA PRODUÇÃO
                  </div>
                  <p style={{ fontSize: '14px', color: '#fca5a5' }}>
                    Foram encontrados erros críticos que impedem o uso em produção. Corrija os problemas antes de prosseguir.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Lista de Validações */}
        {relatorio && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#020617',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              Detalhamento por Aba ({relatorio.totalAbas} abas verificadas)
            </h2>
            <div style={{ display: 'grid', gap: '12px' }}>
              {relatorio.validacoes.map((validacao, index) => (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                  onClick={() => setAbaSelecionada(abaSelecionada === validacao.rota ? null : validacao.rota)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span
                          style={{
                            padding: '4px 12px',
                            backgroundColor: getStatusColor(validacao.status),
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {getStatusLabel(validacao.status)}
                        </span>
                        <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff' }}>
                          {validacao.nome}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                        {validacao.rota}
                      </div>
                      {validacao.erros.length > 0 && (
                        <div style={{ marginTop: '8px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#ef4444', marginBottom: '4px' }}>
                            Erros:
                          </div>
                          {validacao.erros.map((erro, i) => (
                            <div key={i} style={{ fontSize: '11px', color: '#fca5a5', marginLeft: '12px' }}>
                              • {erro}
                            </div>
                          ))}
                        </div>
                      )}
                      {validacao.avisos.length > 0 && (
                        <div style={{ marginTop: '8px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#f59e0b', marginBottom: '4px' }}>
                            Avisos:
                          </div>
                          {validacao.avisos.map((aviso, i) => (
                            <div key={i} style={{ fontSize: '11px', color: '#fcd34d', marginLeft: '12px' }}>
                              • {aviso}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {abaSelecionada === validacao.rota && (
                    <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#1e293b', borderRadius: '4px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px', color: '#94a3b8' }}>
                        Funcionalidades:
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', fontSize: '11px' }}>
                        <div>
                          {validacao.funcionalidades.importar ? '✅' : '❌'} Importar
                        </div>
                        <div>
                          {validacao.funcionalidades.exportar ? '✅' : '❌'} Exportar
                        </div>
                        <div>
                          {validacao.funcionalidades.salvar ? '✅' : '❌'} Salvar
                        </div>
                        <div>
                          {validacao.funcionalidades.gerarPDF ? '✅' : '❌'} Gerar PDF
                        </div>
                        <div>
                          {validacao.funcionalidades.googleDrive ? '✅' : '❌'} Google Drive
                        </div>
                      </div>
                      {validacao.observacoes && (
                        <div style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8' }}>
                          <strong>Observações:</strong> {validacao.observacoes}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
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
              Clique em "Executar Varredura" para iniciar a validação completa do sistema.
            </p>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}




