'use client'

import LayoutComMenu from '../../../../components/LayoutComMenu'
import { useProfile } from '../../../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getMedicoesByWork, deleteMedicao } from '../../../../lib/storage'
import { Medicao, StatusMedicao } from '../../../../lib/types'
import { useState } from 'react'

export default function MedicoesPage() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const obra = getWork(id)
  const [medicoes, setMedicoes] = useState<Medicao[]>(getMedicoesByWork(id))
  const [filtroStatus, setFiltroStatus] = useState<string>('todos')
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')

  if (!obra) {
    return (
      <LayoutComMenu>
        <main
          style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            fontFamily: 'Arial, sans-serif',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Obra não encontrada</h1>
            <Link
              href="/obras/consolidadas"
              style={{
                color: '#3b82f6',
                textDecoration: 'none',
                fontSize: '14px',
              }}
            >
              ← Voltar para Obras Consolidadas
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  // Filtrar medições
  const medicoesFiltradas = medicoes.filter((m) => {
    if (filtroStatus !== 'todos' && m.status !== filtroStatus) return false
    if (filtroTipo !== 'todos' && m.tipo !== filtroTipo) return false
    return true
  })

  const getStatusColor = (status: StatusMedicao) => {
    switch (status) {
      case 'em-elaboracao':
        return '#64748b'
      case 'aguardando-fiscalizacao':
        return '#f59e0b'
      case 'aprovada':
        return '#22c55e'
      case 'reprovada':
        return '#dc2626'
      case 'paga':
        return '#3b82f6'
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: StatusMedicao) => {
    switch (status) {
      case 'em-elaboracao':
        return 'Em Elaboração'
      case 'aguardando-fiscalizacao':
        return 'Aguardando Fiscalização'
      case 'aprovada':
        return 'Aprovada'
      case 'reprovada':
        return 'Reprovada'
      case 'paga':
        return 'Paga'
      default:
        return status
    }
  }

  const getTipoLabel = (tipo: string) => {
    return tipo === 'parcial' ? 'Parcial' : 'Final'
  }

  const handleDelete = (medicaoId: string, numero: string) => {
    if (currentProfile !== 'gestor') return

    const confirmar = window.confirm(
      `⚠️ ATENÇÃO: Deseja realmente excluir a Medição ${numero}?\n\n` +
      `Esta ação NÃO pode ser desfeita!`
    )

    if (confirmar) {
      deleteMedicao(medicaoId)
      setMedicoes(getMedicoesByWork(id))
      alert('✅ Medição excluída com sucesso!')
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR')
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
          minHeight: '100vh',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
                💰 Medições e Pagamentos
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                {obra.nome} • Contrato: {obra.id}
              </p>
            </div>
            <Link
              href={`/obras/${id}/ambiente/medicoes/nova-completa`}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              ➕ Nova Medição
            </Link>
          </div>

          {/* Base Legal */}
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#94a3b8',
            }}
          >
            📚 Base Legal: Lei 14.133/2021 - Arts. 6º (XXIII), 117, 141-145, 147, 169, 174
          </div>
        </div>

        {/* Filtros */}
        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Status
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              >
                <option value="todos">Todos</option>
                <option value="em-elaboracao">Em Elaboração</option>
                <option value="aguardando-fiscalizacao">Aguardando Fiscalização</option>
                <option value="aprovada">Aprovada</option>
                <option value="reprovada">Reprovada</option>
                <option value="paga">Paga</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Tipo
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              >
                <option value="todos">Todos</option>
                <option value="parcial">Parcial</option>
                <option value="final">Final</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Medições */}
        {medicoesFiltradas.length === 0 ? (
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '48px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
            <div style={{ color: '#94a3b8', fontSize: '16px', marginBottom: '8px' }}>
              Nenhuma medição encontrada
            </div>
            <div style={{ color: '#64748b', fontSize: '14px' }}>
              Clique em "Nova Medição" para criar a primeira medição desta obra.
            </div>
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
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #1e293b' }}>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'left',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Nº
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'left',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Tipo
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'left',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Competência
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'left',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Período
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'right',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Valor Bruto
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'right',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Valor Líquido
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Status
                  </th>
                  <th
                    style={{
                      padding: '12px 16px',
                      textAlign: 'center',
                      color: '#94a3b8',
                      fontSize: '12px',
                      fontWeight: 'bold',
                    }}
                  >
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {medicoesFiltradas.map((medicao, index) => (
                  <tr
                    key={medicao.id}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#020617' : '#0f172a',
                      borderBottom: '1px solid #1e293b',
                    }}
                  >
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#ffffff',
                        fontWeight: 'bold',
                        fontSize: '14px',
                      }}
                    >
                      {medicao.numero}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#cbd5e1',
                        fontSize: '14px',
                      }}
                    >
                      {getTipoLabel(medicao.tipo)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#cbd5e1',
                        fontSize: '14px',
                      }}
                    >
                      {medicao.competencia}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#cbd5e1',
                        fontSize: '14px',
                      }}
                    >
                      {formatDate(medicao.periodoExecutadoInicio)} - {formatDate(medicao.periodoExecutadoFim)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '500',
                        textAlign: 'right',
                      }}
                    >
                      {formatCurrency(medicao.valorBruto)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#22c55e',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        textAlign: 'right',
                      }}
                    >
                      {formatCurrency(medicao.valorLiquido)}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        textAlign: 'center',
                      }}
                    >
                      <span
                        style={{
                          padding: '4px 8px',
                          backgroundColor: getStatusColor(medicao.status),
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          display: 'inline-block',
                        }}
                      >
                        {getStatusLabel(medicao.status)}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <Link
                          href={`/obras/${id}/ambiente/medicoes/${medicao.id}`}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#3b82f6',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '4px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            textDecoration: 'none',
                          }}
                        >
                          👁️ Ver
                        </Link>
                        {medicao.status === 'em-elaboracao' && currentProfile === 'gestor' && (
                          <>
                            <Link
                              href={`/obras/${id}/ambiente/medicoes/${medicao.id}/editar`}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#f59e0b',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                textDecoration: 'none',
                              }}
                            >
                              ✏️ Editar
                            </Link>
                            <button
                              onClick={() => handleDelete(medicao.id, medicao.numero)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#dc2626',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer',
                              }}
                            >
                              🗑️ Excluir
                            </button>
                          </>
                        )}
                        {medicao.pdfUrl && (
                          <a
                            href={medicao.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#64748b',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer',
                              textDecoration: 'none',
                            }}
                          >
                            📄 PDF
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}

