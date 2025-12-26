'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks } from '../../lib/storage'
import { Work } from '../../lib/types'
import PlanilhaImport, { OrcamentoBDI } from '../../components/PlanilhaImport'
import { ItemMedicao } from '../../lib/types'

export default function MedicaoPagamentoAdministrativo() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [obraSelecionada, setObraSelecionada] = useState<string>('')
  const [itens, setItens] = useState<ItemMedicao[]>([])
  const [planilhaImportada, setPlanilhaImportada] = useState(false)
  const [valorContratadoSemBDI, setValorContratadoSemBDI] = useState<number>(0)
  const [percentualBDI, setPercentualBDI] = useState<number>(0)
  const [valorBDI, setValorBDI] = useState<number>(0)
  const [valorTotalComBDI, setValorTotalComBDI] = useState<number>(0)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)
    }
  }, [])

  const handleImportPlanilha = (itensImportados: ItemMedicao[]) => {
    setItens(itensImportados)
    setPlanilhaImportada(true)
  }

  const handleOrcamentoBDI = (orcamento: OrcamentoBDI) => {
    setValorContratadoSemBDI(orcamento.valorContratadoSemBDI)
    setPercentualBDI(orcamento.percentualBDI)
    setValorBDI(orcamento.valorBDI)
    setValorTotalComBDI(orcamento.valorTotalComBDI)
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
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
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
            📏 Medição & Pagamentos (Administrativo)
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Finalidade:</strong> Permitir medições e pagamentos independentes, sem acesso direto ao ambiente da obra.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 141, Art. 145, Art. 149
          </p>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#1e3a8a',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <p style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
              📋 REGRA FUNDAMENTAL
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Funciona como cópia funcional do módulo "Medição & Pagamento" da obra. Utiliza apenas planilhas contratuais
              importadas e contratos cadastrados. Proíbe cálculo automático de contrato, reaplicação de BDI, médias,
              bases ou totais derivados.
            </p>
          </div>
        </div>

        {/* Seleção de Obra */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
            Selecionar Obra
          </label>
          <select
            value={obraSelecionada}
            onChange={(e) => {
              setObraSelecionada(e.target.value)
              setItens([])
              setPlanilhaImportada(false)
              setValorContratadoSemBDI(0)
              setPercentualBDI(0)
              setValorBDI(0)
              setValorTotalComBDI(0)
            }}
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
            <option value="">Selecione uma obra...</option>
            {obras.map((obra) => (
              <option key={obra.id} value={obra.id}>
                {obra.nome}
              </option>
            ))}
          </select>
        </div>

        {!obraSelecionada ? (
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
              Selecione uma obra para iniciar a medição administrativa.
            </p>
          </div>
        ) : (
          <>
            {/* Cabeçalho do Orçamento */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                Cabeçalho do Orçamento - Valores Contratuais (Obrigatório)
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                    Valor Contratado sem BDI *
                  </label>
                  <input
                    type="text"
                    value={valorContratadoSemBDI > 0 ? formatCurrency(valorContratadoSemBDI).replace('R$', '').trim() : ''}
                    readOnly
                    placeholder={planilhaImportada ? 'Valor da planilha' : 'Aguardando importação'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                      border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                      borderRadius: '6px',
                      color: planilhaImportada ? '#64748b' : '#ffffff',
                      fontSize: '14px',
                      cursor: 'not-allowed',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                    Percentual de BDI (%)
                  </label>
                  <input
                    type="text"
                    value={percentualBDI > 0 ? `${percentualBDI.toFixed(2)}%` : ''}
                    readOnly
                    placeholder={planilhaImportada ? 'Valor da planilha' : 'Aguardando importação'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                      border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                      borderRadius: '6px',
                      color: planilhaImportada ? '#64748b' : '#ffffff',
                      fontSize: '14px',
                      cursor: 'not-allowed',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                    Valor do BDI
                  </label>
                  <input
                    type="text"
                    value={valorBDI > 0 ? formatCurrency(valorBDI).replace('R$', '').trim() : ''}
                    readOnly
                    placeholder={planilhaImportada ? 'Valor da planilha' : 'Aguardando importação'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                      border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                      borderRadius: '6px',
                      color: planilhaImportada ? '#64748b' : '#ffffff',
                      fontSize: '14px',
                      cursor: 'not-allowed',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                    Valor Total com BDI *
                  </label>
                  <input
                    type="text"
                    value={valorTotalComBDI > 0 ? formatCurrency(valorTotalComBDI).replace('R$', '').trim() : ''}
                    readOnly
                    placeholder={planilhaImportada ? 'Valor da planilha' : 'Aguardando importação'}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                      border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                      borderRadius: '6px',
                      color: planilhaImportada ? '#64748b' : '#ffffff',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      cursor: 'not-allowed',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Importação de Planilha */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                Importar / Carregar Planilha
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                Importe uma planilha com os dados do orçamento. Formatos aceitos: CSV, Excel (XLSX). Colunas esperadas:
                Código, Descrição, Unidade, Quantidade Contratada, Valor Unitário.
              </p>
              <PlanilhaImport
                onImport={handleImportPlanilha}
                onOrcamentoBDI={handleOrcamentoBDI}
                modoMedicao="sintetico"
              />
            </div>

            {/* Lista de Itens */}
            {planilhaImportada && itens.length > 0 && (
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  marginBottom: '24px',
                }}
              >
                <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
                  Itens do Orçamento ({itens.length} itens)
                </h2>
                <div style={{ display: 'grid', gap: '12px', maxHeight: '500px', overflowY: 'auto' }}>
                  {itens.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '16px',
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '13px' }}>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Código</div>
                          <div style={{ color: '#ffffff' }}>{item.codigoServico}</div>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Descrição</div>
                          <div style={{ color: '#ffffff' }}>{item.descricao}</div>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Unidade</div>
                          <div style={{ color: '#ffffff' }}>{item.unidade}</div>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Quantidade Contratada</div>
                          <div style={{ color: '#ffffff' }}>{item.quantidadeContratada.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Valor Unitário</div>
                          <div style={{ color: '#22c55e', fontWeight: 'bold' }}>{formatCurrency(item.valorUnitario)}</div>
                        </div>
                        {item.totalDoItem && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Total do Item</div>
                            <div style={{ color: '#3b82f6', fontWeight: 'bold' }}>{formatCurrency(item.totalDoItem)}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Casos de Uso */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                Casos de Uso
              </h3>
              <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                <li>Medição isolada</li>
                <li>Conferência administrativa</li>
                <li>Auditoria interna</li>
                <li>Pré-liquidação</li>
              </ul>
            </div>
          </>
        )}

        {/* Frase de Governança */}
        <div
          style={{
            marginTop: '32px',
            padding: '24px',
            backgroundColor: '#020617',
            border: '2px solid #3b82f6',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <p style={{ color: '#3b82f6', fontSize: '16px', fontWeight: 'bold', fontStyle: 'italic', margin: 0 }}>
            "No módulo Administrativo & Legal,
            <br />
            nenhum valor nasce,
            <br />
            nenhum cálculo é inventado,
            <br />
            nenhum dado é exibido sem respaldo legal."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}


