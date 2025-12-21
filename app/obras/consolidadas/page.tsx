'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import Link from 'next/link'
import { getAllWorks, getDocumentsByWork, getWorkFacts, deleteWork } from '../../lib/storage'
import { Work } from '../../lib/types'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ObrasConsolidadas() {
  const { profile } = useProfile()
  const router = useRouter()
  const currentProfile = profile || 'gestor'
  const [obras, setObras] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)

  const loadObras = () => {
    if (typeof window !== 'undefined') {
      const allWorks = getAllWorks()
      // Filtrar apenas obras consolidadas
      const consolidadas = allWorks.filter((work) => work.status === 'consolidada')
      setObras(consolidadas)
      setLoading(false)
    }
  }

  useEffect(() => {
    loadObras()
  }, [])

  const handleDelete = (obraId: string, obraNome: string) => {
    const confirmar = window.confirm(
      `⚠️ ATENÇÃO: Deseja realmente excluir a obra "${obraNome}"?\n\n` +
      `Esta ação irá excluir:\n` +
      `• A obra\n` +
      `• Todos os documentos vinculados\n` +
      `• Todos os diários de obra\n` +
      `• Todas as informações relacionadas\n\n` +
      `Esta ação NÃO pode ser desfeita!`
    )

    if (confirmar) {
      deleteWork(obraId)
      alert('✅ Obra excluída com sucesso!')
      loadObras() // Recarregar lista
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'consolidada':
        return '#22c55e' // Verde
      case 'em-validacao':
        return '#f59e0b' // Amarelo
      case 'rascunho':
        return '#64748b' // Cinza
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'consolidada':
        return 'Consolidada'
      case 'em-validacao':
        return 'Em Validação'
      case 'rascunho':
        return 'Rascunho'
      default:
        return status
    }
  }

  const getDisciplinaLabel = (disciplinas: string[]) => {
    if (!disciplinas || disciplinas.length === 0) return 'Não especificado'
    if (disciplinas.length === 1) {
      return disciplinas[0].charAt(0).toUpperCase() + disciplinas[0].slice(1)
    }
    if (disciplinas.length > 3) {
      return `${disciplinas.length} disciplinas`
    }
    return disciplinas.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(', ')
  }

  const getPercentualExecucao = (obraId: string) => {
    // Por enquanto retorna 0, mas pode ser calculado baseado em medições futuras
    return 0
  }

  const hasPendencias = (obraId: string) => {
    const documentos = getDocumentsByWork(obraId)
    // Verificar se há documentos não validados
    const naoValidados = documentos.filter((doc) => doc.status !== 'validado')
    return naoValidados.length > 0
  }

  if (loading) {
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
            <div style={{ fontSize: '24px', marginBottom: '16px' }}>Carregando...</div>
          </div>
        </main>
      </LayoutComMenu>
    )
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
          <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>
            Obras Consolidadas
          </h1>
          <p style={{ color: '#cbd5e1', marginBottom: '16px' }}>
            Selecione uma obra para acessar o ambiente completo de gestão e fiscalização.
          </p>
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#cbd5e1',
              display: 'inline-block',
            }}
          >
            <strong>Total de obras consolidadas:</strong> {obras.length}
          </div>
        </div>

        {/* Lista de Templates */}
        {obras.length === 0 ? (
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '48px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <h2 style={{ fontSize: '20px', marginBottom: '8px', color: '#ffffff' }}>
              Nenhuma obra consolidada
            </h2>
            <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
              Consolide uma obra na página "Nova Obra" para que ela apareça aqui.
            </p>
            <Link
              href="/obras/nova"
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                borderRadius: '6px',
                textDecoration: 'none',
                fontWeight: 'bold',
              }}
            >
              Criar Nova Obra
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
              gap: '24px',
            }}
          >
            {obras.map((obra) => {
              const percentual = getPercentualExecucao(obra.id)
              const temPendencias = hasPendencias(obra.id)
              const facts = getWorkFacts(obra.id)

              return (
                <div
                  key={obra.id}
                  style={{
                    backgroundColor: '#020617',
                    border: temPendencias ? '2px solid #f59e0b' : '1px solid #1e293b',
                    borderRadius: '8px',
                    padding: '24px',
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = temPendencias ? '#f59e0b' : '#1e293b'
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  {/* Indicador de Status */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      display: 'flex',
                      gap: '8px',
                    }}
                  >
                    {temPendencias && (
                      <div
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#78350f',
                          border: '1px solid #f59e0b',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          color: '#fcd34d',
                        }}
                      >
                        ⚠️ Pendências
                      </div>
                    )}
                    <div
                      style={{
                        padding: '4px 8px',
                        backgroundColor: getStatusColor(obra.status),
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        color: '#ffffff',
                      }}
                    >
                      {getStatusLabel(obra.status)}
                    </div>
                  </div>

                  {/* Nome da Obra */}
                  <h2
                    style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      marginBottom: '12px',
                      color: '#ffffff',
                      paddingRight: '120px',
                    }}
                  >
                    {obra.nome}
                  </h2>

                  {/* Unidade e Local */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Unidade / Local
                    </div>
                    <div style={{ color: '#cbd5e1', fontSize: '14px' }}>
                      {obra.unidade} - {obra.local}
                    </div>
                  </div>

                  {/* Tipo de Engenharia */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Tipo de Engenharia
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {obra.disciplinas && obra.disciplinas.length > 0 ? (
                        obra.disciplinas.map((disc, idx) => (
                          <span
                            key={idx}
                            style={{
                              padding: '4px 8px',
                              backgroundColor: '#1e3a8a',
                              borderRadius: '4px',
                              fontSize: '11px',
                              textTransform: 'capitalize',
                            }}
                          >
                            {disc}
                          </span>
                        ))
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '12px' }}>Não especificado</span>
                      )}
                    </div>
                  </div>

                  {/* Datas */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px',
                      marginBottom: '16px',
                    }}
                  >
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Início Previsto
                      </div>
                      <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                        {obra.dataInicioPrevista
                          ? new Date(obra.dataInicioPrevista).toLocaleDateString('pt-BR')
                          : '-'}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Término Previsto
                      </div>
                      <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                        {obra.dataTerminoPrevista
                          ? new Date(obra.dataTerminoPrevista).toLocaleDateString('pt-BR')
                          : '-'}
                      </div>
                    </div>
                  </div>

                  {/* Percentual de Execução */}
                  {percentual > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: '4px',
                        }}
                      >
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>Execução Física</span>
                        <span style={{ color: '#22c55e', fontSize: '14px', fontWeight: 'bold' }}>
                          {percentual}%
                        </span>
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: '8px',
                          backgroundColor: '#1e293b',
                          borderRadius: '4px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${percentual}%`,
                            height: '100%',
                            backgroundColor: '#22c55e',
                            transition: 'width 0.3s',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Informações do Contrato */}
                  {facts.contract && (
                    <div
                      style={{
                        padding: '12px',
                        backgroundColor: '#1e293b',
                        borderRadius: '6px',
                        marginBottom: '16px',
                      }}
                    >
                      <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                        Contrato
                      </div>
                      {facts.contract.number && (
                        <div style={{ color: '#ffffff', fontSize: '13px', marginBottom: '2px' }}>
                          Nº {facts.contract.number}
                        </div>
                      )}
                      {facts.contract.value && (
                        <div style={{ color: '#22c55e', fontSize: '14px', fontWeight: 'bold' }}>
                          R${' '}
                          {typeof facts.contract.value === 'number'
                            ? facts.contract.value.toLocaleString('pt-BR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })
                            : facts.contract.value}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Botões de Ação */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                    <Link
                      href={`/obras/${obra.id}/ambiente`}
                      style={{
                        flex: 1,
                        padding: '12px 24px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        borderRadius: '6px',
                        textDecoration: 'none',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#2563eb'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#3b82f6'
                      }}
                    >
                      Abrir Ambiente →
                    </Link>
                    <button
                      onClick={() => handleDelete(obra.id, obra.nome)}
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#b91c1c'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#dc2626'
                      }}
                      title="Excluir obra permanentemente"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}





