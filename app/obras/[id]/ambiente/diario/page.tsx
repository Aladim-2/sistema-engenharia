'use client'

import LayoutComMenu from '../../../../components/LayoutComMenu'
import { useProfile } from '../../../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getWorkFacts, getDiariosByWork, saveDiarioObra } from '../../../../lib/storage'
import { DiarioObra } from '../../../../lib/types'
import { generateDiarioPDF } from '../../../../lib/pdfGenerator'
import { verificarEGerarDiariosConsolidados } from '../../../../lib/diarioGenerator'
import { useState, useEffect } from 'react'

export default function DiarioObraList() {
  const { profile } = useProfile()
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const obra = getWork(id)
  const facts = getWorkFacts(id)
  const [diarios, setDiarios] = useState<DiarioObra[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const diariosList = getDiariosByWork(id)
      setDiarios(diariosList)
      setLoading(false)
    }
  }, [id])

  if (!obra) {
    return (
      <LayoutComMenu>
        <main
          style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Obra não encontrada</h1>
            <Link href="/obras/consolidadas" style={{ color: '#3b82f6', textDecoration: 'none' }}>
              ← Voltar
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'oficializado':
        return '#22c55e'
      case 'retificado':
        return '#3b82f6'
      case 'rascunho':
        return '#64748b'
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'oficializado':
        return 'Oficializado'
      case 'retificado':
        return 'Retificado'
      case 'rascunho':
        return 'Rascunho'
      default:
        return status
    }
  }

  const handleGeneratePDF = (diario: DiarioObra) => {
    try {
      generateDiarioPDF({ obra, facts, diario })
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Erro ao gerar PDF. Tente novamente.')
    }
  }

  const getPeriodoLabel = (periodo: string) => {
    switch (periodo) {
      case 'manha':
        return 'Manhã'
      case 'tarde':
        return 'Tarde'
      case 'integral':
        return 'Integral'
      default:
        return periodo
    }
  }

  const getTipoLabel = (tipo: string) => {
    switch (tipo) {
      case 'diario':
        return '📅 Diário'
      case 'semanal':
        return '📆 Semanal'
      case 'mensal':
        return '📊 Mensal'
      default:
        return tipo
    }
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case 'diario':
        return '#3b82f6'
      case 'semanal':
        return '#22c55e'
      case 'mensal':
        return '#f59e0b'
      default:
        return '#64748b'
    }
  }

  const handleValidar = (diario: DiarioObra) => {
    const nomeGestor = prompt('Digite seu nome para validar:')
    if (!nomeGestor) return

    const diarioAtualizado: DiarioObra = {
      ...diario,
      status: diario.tipo === 'mensal' ? 'homologado' : 'validado',
      validadoPor: nomeGestor,
      dataValidacao: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    if (diario.tipo === 'mensal') {
      diarioAtualizado.homologadoPor = nomeGestor
      diarioAtualizado.dataHomologacao = new Date().toISOString()
    }

    saveDiarioObra(diarioAtualizado)
    alert('✅ Diário validado/homologado com sucesso!')
    
    // Recarregar lista
    const diariosList = getDiariosByWork(id)
    setDiarios(diariosList)
  }

  const handleRegenerarConsolidados = () => {
    // Regenerar todos os diários consolidados
    diarios
      .filter((d) => d.tipo === 'diario')
      .forEach((d) => {
        verificarEGerarDiariosConsolidados(id, d.dataRegistro)
      })
    
    const diariosList = getDiariosByWork(id)
    setDiarios(diariosList)
    alert('✅ Diários consolidados regenerados!')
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
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <Link
            href={`/obras/${id}/ambiente`}
            style={{
              color: '#3b82f6',
              textDecoration: 'none',
              fontSize: '14px',
              marginBottom: '16px',
              display: 'inline-block',
            }}
          >
            ← Voltar para Ambiente da Obra
          </Link>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>📓 Diário de Obra</h1>
              <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
                {obra.nome} - {obra.unidade}
              </p>
              {facts.contract?.number && (
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Contrato: {facts.contract.number}</div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => router.push(`/obras/${id}/ambiente/diario/novo`)}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                title="Criar apenas Diário Diário (semanais e mensais são gerados automaticamente)"
              >
                ➕ Novo Diário Diário
              </button>
              <button
                onClick={handleRegenerarConsolidados}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                title="Regenerar diários semanais e mensais automaticamente"
              >
                🔄 Regenerar Consolidados
              </button>
            </div>
          </div>
          <div
            style={{
              marginTop: '16px',
              padding: '8px 12px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#cbd5e1',
              display: 'inline-block',
            }}
          >
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117 (fiscalização), Art. 174 (controle e registro)
          </div>
        </div>

        {/* Tabela de Diários */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <p style={{ color: '#94a3b8' }}>Carregando...</p>
          </div>
        ) : diarios.length === 0 ? (
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '48px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📓</div>
            <h2 style={{ fontSize: '20px', marginBottom: '8px', color: '#ffffff' }}>
              Nenhum diário registrado
            </h2>
            <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
              Clique em "Novo Diário de Obra" para criar o primeiro registro.
            </p>
            <button
              onClick={() => router.push(`/obras/${id}/ambiente/diario/novo`)}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
              }}
            >
              ➕ Criar Primeiro Diário
            </button>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1e293b', borderBottom: '1px solid #334155' }}>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Tipo
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Data / Período
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Período
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Condições Climáticas
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Responsável Técnico
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'right',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#94a3b8',
                        textTransform: 'uppercase',
                      }}
                    >
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {diarios.map((diario) => (
                    <tr
                      key={diario.id}
                      style={{
                        borderBottom: '1px solid #1e293b',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#1e293b'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '4px 8px',
                            backgroundColor: getTipoColor(diario.tipo || 'diario'),
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {getTipoLabel(diario.tipo || 'diario')}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#ffffff', fontSize: '14px' }}>
                        {diario.tipo === 'diario' ? (
                          new Date(diario.dataRegistro).toLocaleDateString('pt-BR')
                        ) : diario.tipo === 'semanal' ? (
                          diario.periodoInicio && diario.periodoFim
                            ? `${new Date(diario.periodoInicio).toLocaleDateString('pt-BR')} a ${new Date(diario.periodoFim).toLocaleDateString('pt-BR')}`
                            : new Date(diario.dataRegistro).toLocaleDateString('pt-BR')
                        ) : (
                          diario.mesAno
                            ? new Date(diario.mesAno + '-01').toLocaleDateString('pt-BR', {
                                month: 'long',
                                year: 'numeric',
                              })
                            : new Date(diario.dataRegistro).toLocaleDateString('pt-BR')
                        )}
                        {diario.diariosVinculados && diario.diariosVinculados.length > 0 && (
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                            {diario.diariosVinculados.length} diário(s) vinculado(s)
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#cbd5e1', fontSize: '14px' }}>
                        {diario.tipo === 'diario' ? getPeriodoLabel(diario.periodo) : '-'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#cbd5e1', fontSize: '14px' }}>
                        {diario.clima || diario.condicoesClimaticas || '-'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#cbd5e1', fontSize: '14px' }}>
                        <div>{diario.fiscalResponsavel}</div>
                        {diario.creaArt && (
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>{diario.creaArt}</div>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '4px 8px',
                            backgroundColor: getStatusColor(diario.status),
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {getStatusLabel(diario.status)}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => router.push(`/obras/${id}/ambiente/diario/${diario.id}`)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#3b82f6',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px',
                            }}
                          >
                            Visualizar
                          </button>
                          {diario.tipo === 'diario' && diario.status === 'rascunho' && (
                            <button
                              onClick={() => router.push(`/obras/${id}/ambiente/diario/${diario.id}/editar`)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#f59e0b',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '12px',
                              }}
                            >
                              Editar
                            </button>
                          )}
                          {(diario.tipo === 'semanal' || diario.tipo === 'mensal') &&
                            (diario.status === 'rascunho' || diario.status === 'oficializado') && (
                              <button
                                onClick={() => handleValidar(diario)}
                                style={{
                                  padding: '6px 12px',
                                  backgroundColor: '#22c55e',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px',
                                }}
                                title={diario.tipo === 'mensal' ? 'Homologar Diário Mensal' : 'Validar Diário Semanal'}
                              >
                                {diario.tipo === 'mensal' ? 'Homologar' : 'Validar'}
                              </button>
                            )}
                          <button
                            onClick={() => handleGeneratePDF(diario)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: diario.status === 'oficializado' ? '#22c55e' : '#64748b',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                            title={diario.status === 'oficializado' ? 'Gerar PDF Oficial' : 'Gerar PDF (Rascunho)'}
                          >
                            📄 PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}

