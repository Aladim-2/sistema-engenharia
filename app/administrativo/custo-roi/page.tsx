'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks } from '../../lib/storage'
import { Work, Medicao } from '../../lib/types'

interface IndicadorROI {
  obraId: string
  obraNome: string
  valorContratado: number
  valorPago: number
  valorMedido: number
  roi: number // Percentual
  desvioCusto: number // Percentual
  curvaDesembolso: Array<{ mes: string; previsto: number; realizado: number }>
  comparativo: {
    previsto: number
    realizado: number
    diferenca: number
    percentual: number
  }
}

export default function CustoROI() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [medicoes, setMedicoes] = useState<Medicao[]>([])
  const [indicadores, setIndicadores] = useState<IndicadorROI[]>([])
  const [filtroObra, setFiltroObra] = useState<string>('todas')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      // Carregar medições do localStorage
      const medicoesSalvas = localStorage.getItem('sigef-medicoes')
      const medicoesData = medicoesSalvas ? JSON.parse(medicoesSalvas) : []
      setMedicoes(medicoesData)

      // Calcular indicadores baseados em medições aprovadas e pagamentos realizados
      calcularIndicadores(obrasData, medicoesData)
    }
  }, [])

  const calcularIndicadores = (obrasData: Work[], medicoesData: Medicao[]) => {
    const indicadoresCalculados: IndicadorROI[] = []

    obrasData.forEach((obra) => {
      const medicoesObra = medicoesData.filter((m) => m.workId === obra.id && m.status === 'aprovada')
      const valorPago = medicoesObra.reduce((sum, m) => sum + (m.valorLiquido || 0), 0)
      const valorMedido = medicoesObra.reduce((sum, m) => sum + (m.valorBruto || 0), 0)
      const valorContratado = obra.facts?.contract?.value || 0

      if (valorContratado > 0) {
        const roi = ((valorMedido - valorContratado) / valorContratado) * 100
        const desvioCusto = ((valorPago - valorContratado) / valorContratado) * 100

        indicadoresCalculados.push({
          obraId: obra.id,
          obraNome: obra.nome,
          valorContratado,
          valorPago,
          valorMedido,
          roi,
          desvioCusto,
          curvaDesembolso: [], // Implementar cálculo de curva
          comparativo: {
            previsto: valorContratado,
            realizado: valorPago,
            diferenca: valorPago - valorContratado,
            percentual: desvioCusto,
          },
        })
      }
    })

    setIndicadores(indicadoresCalculados)
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const formatPercent = (value: number): string => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`
  }

  const indicadoresFiltrados = indicadores.filter((ind) => {
    if (filtroObra !== 'todas' && ind.obraId !== filtroObra) return false
    return true
  })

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
            📊 Custo & ROI
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Finalidade:</strong> Análise gerencial, sem interferir no contrato.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 11, Art. 174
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
              Utiliza dados consolidados de medições aprovadas e pagamentos realizados. Não altera valor contratual,
              BDI ou preços unitários. Indicadores permitidos: ROI, desvio de custo, curva de desembolso, comparativo
              previsto × realizado.
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Filtrar por Obra
              </label>
              <select
                value={filtroObra}
                onChange={(e) => setFiltroObra(e.target.value)}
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
                <option value="todas">Todas as Obras</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Indicadores */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Indicadores Gerenciais
          </h2>
          {indicadoresFiltrados.length === 0 ? (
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
                Nenhum indicador disponível. Os indicadores são calculados com base em medições aprovadas e pagamentos
                realizados.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {indicadoresFiltrados.map((ind) => (
                <div
                  key={ind.obraId}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                >
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
                    {ind.obraNome}
                  </h3>

                  {/* Indicadores Principais */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>ROI</div>
                      <div
                        style={{
                          color: ind.roi >= 0 ? '#22c55e' : '#dc2626',
                          fontSize: '18px',
                          fontWeight: 'bold',
                        }}
                      >
                        {formatPercent(ind.roi)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Desvio de Custo</div>
                      <div
                        style={{
                          color: ind.desvioCusto >= 0 ? '#dc2626' : '#22c55e',
                          fontSize: '18px',
                          fontWeight: 'bold',
                        }}
                      >
                        {formatPercent(ind.desvioCusto)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Contratado</div>
                      <div style={{ color: '#3b82f6', fontSize: '16px', fontWeight: 'bold' }}>
                        {formatCurrency(ind.valorContratado)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Pago</div>
                      <div style={{ color: '#f59e0b', fontSize: '16px', fontWeight: 'bold' }}>
                        {formatCurrency(ind.valorPago)}
                      </div>
                    </div>
                  </div>

                  {/* Comparativo Previsto × Realizado */}
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      marginBottom: '16px',
                    }}
                  >
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                      Comparativo Previsto × Realizado
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', fontSize: '13px' }}>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Previsto</div>
                        <div style={{ color: '#ffffff' }}>{formatCurrency(ind.comparativo.previsto)}</div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Realizado</div>
                        <div style={{ color: '#ffffff' }}>{formatCurrency(ind.comparativo.realizado)}</div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Diferença</div>
                        <div
                          style={{
                            color: ind.comparativo.diferenca >= 0 ? '#dc2626' : '#22c55e',
                            fontWeight: 'bold',
                          }}
                        >
                          {formatCurrency(ind.comparativo.diferenca)}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Percentual</div>
                        <div
                          style={{
                            color: ind.comparativo.percentual >= 0 ? '#dc2626' : '#22c55e',
                            fontWeight: 'bold',
                          }}
                        >
                          {formatPercent(ind.comparativo.percentual)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Aviso Importante */}
        <div
          style={{
            marginTop: '24px',
            padding: '16px',
            backgroundColor: '#78350f',
            border: '2px solid #f59e0b',
            borderRadius: '8px',
          }}
        >
          <p style={{ color: '#fcd34d', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
            ⚠️ <strong>AVISO:</strong> Estes indicadores são apenas para análise gerencial. Não alteram valores
            contratuais, BDI ou preços unitários. Todos os valores são baseados em medições aprovadas e pagamentos
            realizados.
          </p>
        </div>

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

