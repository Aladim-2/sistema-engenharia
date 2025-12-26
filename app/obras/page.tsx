'use client'

import { useProfile } from '../contexts/ProfileContext'
import MenuGestor from '../components/MenuGestor'
import MenuFiscal from '../components/MenuFiscal'
import ContextMenu from '../components/ContextMenu'
import DeleteWorkModal from '../components/DeleteWorkModal'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { deleteWork, archiveWork, canDeleteWork, getAllWorks, getWork } from '../lib/storage'
import { saveAuditLog } from '../lib/auditLog'
import { Work } from '../lib/types'

interface Obra {
  id: string
  nome: string
  unidade: string
  local: string
  dataInicio: string
  dataTerminoPrevista: string
  status: 'planejada' | 'em-execucao' | 'paralisada' | 'concluida'
  fiscal: string
  gestor: string
  situacaoConformidade: 'sem-nc' | 'com-nc-aberta'
  percentualExecucao: number
  modalidade: string
  tipoContrato: string
  fonteRecurso: string
  situacaoLegal: string
  temAditivoPendente: boolean
  ultimaMedicao: string
}

export default function Obras() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'

  const [filtroStatus, setFiltroStatus] = useState<string>('todos')
  const [filtroConformidade, setFiltroConformidade] = useState<string>('todos')
  const [filtroUnidade, setFiltroUnidade] = useState<string>('todos')
  const [busca, setBusca] = useState<string>('')
  const [visualizacao, setVisualizacao] = useState<'cards' | 'tabela'>('cards')
  
  // Menu de contexto
  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
    obraId: string
  } | null>(null)
  
  // Modal de exclusão
  const [deleteModal, setDeleteModal] = useState<{
    obra: Work | Obra
    canDelete: boolean
  } | null>(null)
  
  // Estado para atualizar lista após exclusão
  const [refreshKey, setRefreshKey] = useState(0)

  const coerceToWork = (obra: Obra): Work => {
    const now = new Date().toISOString()
    return {
      id: obra.id,
      nome: obra.nome,
      unidade: obra.unidade,
      local: obra.local,
      disciplinas: [],
      tipoMedicao: 'unica',
      status: 'rascunho',
      gestor: obra.gestor,
      fiscal: obra.fiscal,
      createdAt: now,
      updatedAt: now,
    }
  }

  const handleContextMenu = (e: any, obraId: string) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({ x: e.clientX, y: e.clientY, obraId })
  }

  const handleOpenDeleteModal = (obraId: string) => {
    const stored = getWork(obraId)
    const fallback = todasObras.find((o) => o.id === obraId)
    const obra = stored || (fallback ? coerceToWork(fallback) : null)
    if (!obra) return

    const canDelete = canDeleteWork(obraId)
    setDeleteModal({ obra, canDelete })
  }

  const handleConfirmDelete = () => {
    if (!deleteModal) return
    const obraId = deleteModal.obra.id

    if (deleteModal.canDelete) {
      deleteWork(obraId)
      saveAuditLog({
        id: `audit-${Date.now()}-${Math.random()}`,
        userId: currentProfile,
        userProfile: currentProfile as 'gestor' | 'fiscal',
        action: 'exclusao',
        entityType: 'obra',
        entityId: obraId,
        entityName: deleteModal.obra.nome,
        details: 'Exclusão definitiva da obra',
        timestamp: new Date().toISOString(),
      })
    } else {
      archiveWork(obraId)
      saveAuditLog({
        id: `audit-${Date.now()}-${Math.random()}`,
        userId: currentProfile,
        userProfile: currentProfile as 'gestor' | 'fiscal',
        action: 'arquivamento',
        entityType: 'obra',
        entityId: obraId,
        entityName: deleteModal.obra.nome,
        details: 'Arquivamento da obra (preservação de dados)',
        timestamp: new Date().toISOString(),
      })
    }

    setDeleteModal(null)
    setContextMenu(null)
    setRefreshKey((k) => k + 1)
  }

  // Dados de exemplo - Obras completas
  const todasObras: Obra[] = [
    {
      id: '1',
      nome: 'Obra Bairro Post Lução Caetano',
      unidade: 'Secretaria de Obras',
      local: 'Bairro Post Lução Caetano - Itabuna/BA',
      dataInicio: '15/01/2024',
      dataTerminoPrevista: '15/12/2024',
      status: 'em-execucao',
      fiscal: 'João Silva',
      gestor: 'Valter Alves',
      situacaoConformidade: 'com-nc-aberta',
      percentualExecucao: 45,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'Recursos Próprios',
      situacaoLegal: 'Regular',
      temAditivoPendente: true,
      ultimaMedicao: '15/10/2024',
    },
    {
      id: '2',
      nome: 'Pavimentação Av. Principal',
      unidade: 'Secretaria de Obras',
      local: 'Av. Principal, 123 - Centro',
      dataInicio: '01/02/2024',
      dataTerminoPrevista: '30/11/2024',
      status: 'em-execucao',
      fiscal: 'Maria Santos',
      gestor: 'Valter Alves',
      situacaoConformidade: 'sem-nc',
      percentualExecucao: 68,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'FNDE',
      situacaoLegal: 'Regular',
      temAditivoPendente: false,
      ultimaMedicao: '20/10/2024',
    },
    {
      id: '3',
      nome: 'Construção Escola Municipal',
      unidade: 'Secretaria de Educação',
      local: 'Rua das Flores, 456 - Bairro Novo',
      dataInicio: '10/03/2024',
      dataTerminoPrevista: '20/12/2024',
      status: 'em-execucao',
      fiscal: 'Pedro Costa',
      gestor: 'Valter Alves',
      situacaoConformidade: 'com-nc-aberta',
      percentualExecucao: 32,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'FNDE',
      situacaoLegal: 'Regular',
      temAditivoPendente: false,
      ultimaMedicao: '10/10/2024',
    },
    {
      id: '4',
      nome: 'Reforma Hospital Central',
      unidade: 'Secretaria de Saúde',
      local: 'Av. Saúde, 789 - Centro',
      dataInicio: '05/01/2024',
      dataTerminoPrevista: '10/11/2024',
      status: 'paralisada',
      fiscal: 'Ana Lima',
      gestor: 'Valter Alves',
      situacaoConformidade: 'com-nc-aberta',
      percentualExecucao: 25,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'SUS',
      situacaoLegal: 'Regular',
      temAditivoPendente: true,
      ultimaMedicao: '05/09/2024',
    },
    {
      id: '5',
      nome: 'Drenagem Urbana',
      unidade: 'Secretaria de Obras',
      local: 'Rua do Comércio, 321 - Centro',
      dataInicio: '20/12/2023',
      dataTerminoPrevista: '15/10/2024',
      status: 'concluida',
      fiscal: 'Carlos Mendes',
      gestor: 'Valter Alves',
      situacaoConformidade: 'sem-nc',
      percentualExecucao: 100,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'Recursos Próprios',
      situacaoLegal: 'Regular',
      temAditivoPendente: false,
      ultimaMedicao: '15/10/2024',
    },
    {
      id: '6',
      nome: 'Iluminação Pública',
      unidade: 'Secretaria de Obras',
      local: 'Av. Beira Mar, 654 - Orla',
      dataInicio: '-',
      dataTerminoPrevista: '30/12/2024',
      status: 'planejada',
      fiscal: '-',
      gestor: 'Valter Alves',
      situacaoConformidade: 'sem-nc',
      percentualExecucao: 0,
      modalidade: 'Obra Pública',
      tipoContrato: 'Contrato de Obra',
      fonteRecurso: 'Recursos Próprios',
      situacaoLegal: 'Aguardando OS',
      temAditivoPendente: false,
      ultimaMedicao: '-',
    },
  ]

  // Filtros
  const obrasFiltradas = todasObras.filter((obra) => {
    if (filtroStatus !== 'todos' && obra.status !== filtroStatus) return false
    if (filtroConformidade !== 'todos' && obra.situacaoConformidade !== filtroConformidade)
      return false
    if (filtroUnidade !== 'todos' && obra.unidade !== filtroUnidade) return false
    if (
      busca &&
      !obra.nome.toLowerCase().includes(busca.toLowerCase()) &&
      !obra.local.toLowerCase().includes(busca.toLowerCase()) &&
      !obra.unidade.toLowerCase().includes(busca.toLowerCase())
    )
      return false
    return true
  })

  // Estatísticas
  const obrasAtivas = todasObras.filter((o) => o.status === 'em-execucao').length
  const obrasConcluidas = todasObras.filter((o) => o.status === 'concluida').length
  const obrasComAlerta = todasObras.filter(
    (o) => o.situacaoConformidade === 'com-nc-aberta' || o.temAditivoPendente
  ).length
  const obrasParalisadas = todasObras.filter((o) => o.status === 'paralisada').length
  const obrasSemFiscal = todasObras.filter((o) => o.fiscal === '-').length
  const obrasSemMedicao = todasObras.filter((o) => o.ultimaMedicao === '-').length
  const obrasComAditivoPendente = todasObras.filter((o) => o.temAditivoPendente).length

  // Funções auxiliares
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'em-execucao':
        return '#22c55e' // Verde
      case 'planejada':
        return '#64748b' // Cinza
      case 'paralisada':
        return '#dc2626' // Vermelho
      case 'concluida':
        return '#3b82f6' // Azul
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'em-execucao':
        return 'Em Execução'
      case 'planejada':
        return 'Planejada'
      case 'paralisada':
        return 'Paralisada'
      case 'concluida':
        return 'Concluída'
      default:
        return status
    }
  }

  const getConformidadeColor = (situacao: string) => {
    return situacao === 'com-nc-aberta' ? '#dc2626' : '#22c55e'
  }

  const getConformidadeLabel = (situacao: string) => {
    return situacao === 'com-nc-aberta' ? 'Com NC Aberta' : 'Sem NC'
  }

  // Verificar prazos vencendo (últimos 30 dias)
  const hoje = new Date()
  const obrasComPrazoVencendo = todasObras.filter((obra) => {
    if (obra.status === 'concluida' || obra.dataTerminoPrevista === '-') return false
    const [dia, mes, ano] = obra.dataTerminoPrevista.split('/')
    const dataTermino = new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia))
    const diasRestantes = Math.ceil((dataTermino.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
    return diasRestantes <= 30 && diasRestantes >= 0
  }).length

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {currentProfile === 'gestor' ? <MenuGestor /> : <MenuFiscal />}

      <main
        style={{
          flex: 1,
          padding: '32px',
          background: 'linear-gradient(135deg, #020617, #0f172a)',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
          overflowY: 'auto',
        }}
      >
        {/* 5.1 Cabeçalho */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1, minWidth: '300px' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>
              Obras e Contratos
            </h1>
            <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
              Registro público-organizacional das obras - Lei 14.133/2021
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
              <strong>Base Legal:</strong> Art. 8º, Art. 11, Art. 117 - Lei 14.133/2021
            </div>
          </div>
          {currentProfile === 'gestor' && (
            <Link
              href="/obras/nova"
              style={{
                padding: '12px 24px',
                backgroundColor: '#1e40af',
                color: '#ffffff',
                borderRadius: '8px',
                textDecoration: 'none',
                fontWeight: 'bold',
                transition: 'background-color 0.2s',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1e3a8a'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#1e40af'
              }}
            >
              <span>+</span> Nova Obra
            </Link>
          )}
        </div>

        {/* Contadores */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
              Obras Ativas
            </div>
            <div style={{ color: '#22c55e', fontSize: '28px', fontWeight: 'bold' }}>
              {obrasAtivas}
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
              Obras Concluídas
            </div>
            <div style={{ color: '#3b82f6', fontSize: '28px', fontWeight: 'bold' }}>
              {obrasConcluidas}
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
              Obras com Alerta
            </div>
            <div style={{ color: '#f59e0b', fontSize: '28px', fontWeight: 'bold' }}>
              {obrasComAlerta}
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
              Total de Obras
            </div>
            <div style={{ color: '#ffffff', fontSize: '28px', fontWeight: 'bold' }}>
              {todasObras.length}
            </div>
          </div>
        </div>

        {/* 5.2 Bloco de Alertas */}
        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '24px',
            marginBottom: '24px',
          }}
        >
          <h2
            style={{
              fontSize: '18px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            ⚠️ Alertas e Pendências
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '12px',
            }}
          >
            {obrasComAlerta > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#7f1d1d',
                  border: '1px solid #dc2626',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>❌</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Não Conformidades Abertas
                  </div>
                  <div style={{ color: '#fca5a5', fontSize: '12px' }}>
                    {todasObras.filter((o) => o.situacaoConformidade === 'com-nc-aberta').length}{' '}
                    obra(s)
                  </div>
                </div>
              </div>
            )}
            {obrasComPrazoVencendo > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>⏰</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Prazos Vencendo
                  </div>
                  <div style={{ color: '#fcd34d', fontSize: '12px' }}>
                    {obrasComPrazoVencendo} obra(s) com prazo ≤ 30 dias
                  </div>
                </div>
              </div>
            )}
            {obrasSemFiscal > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>👤</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Obras sem Fiscal
                  </div>
                  <div style={{ color: '#fcd34d', fontSize: '12px' }}>
                    {obrasSemFiscal} obra(s) sem fiscal designado
                  </div>
                </div>
              </div>
            )}
            {obrasSemMedicao > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>📊</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Sem Medição no Período
                  </div>
                  <div style={{ color: '#fcd34d', fontSize: '12px' }}>
                    {obrasSemMedicao} obra(s) sem medição
                  </div>
                </div>
              </div>
            )}
            {obrasComAditivoPendente > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>📄</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Aditivos Pendentes
                  </div>
                  <div style={{ color: '#fcd34d', fontSize: '12px' }}>
                    {obrasComAditivoPendente} obra(s) com aditivo pendente
                  </div>
                </div>
              </div>
            )}
            {obrasParalisadas > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#7f1d1d',
                  border: '1px solid #dc2626',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '24px' }}>⏸️</div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: '14px' }}>
                    Obras Paralisadas
                  </div>
                  <div style={{ color: '#fca5a5', fontSize: '12px' }}>
                    {obrasParalisadas} obra(s) paralisada(s)
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 5.3 Filtros */}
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
              marginBottom: '16px',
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
                🔍 Buscar
              </label>
              <input
                type="text"
                placeholder="Nome, local ou unidade..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              />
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
                <option value="planejada">Planejada</option>
                <option value="em-execucao">Em Execução</option>
                <option value="paralisada">Paralisada</option>
                <option value="concluida">Concluída</option>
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
                Conformidade
              </label>
              <select
                value={filtroConformidade}
                onChange={(e) => setFiltroConformidade(e.target.value)}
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
                <option value="sem-nc">Sem NC</option>
                <option value="com-nc-aberta">Com NC Aberta</option>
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
                Unidade Gestora
              </label>
              <select
                value={filtroUnidade}
                onChange={(e) => setFiltroUnidade(e.target.value)}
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
                <option value="todos">Todas</option>
                <option value="Secretaria de Obras">Secretaria de Obras</option>
                <option value="Secretaria de Educação">Secretaria de Educação</option>
                <option value="Secretaria de Saúde">Secretaria de Saúde</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ color: '#94a3b8', fontSize: '12px' }}>Visualização:</span>
            <button
              onClick={() => setVisualizacao('cards')}
              style={{
                padding: '6px 12px',
                backgroundColor: visualizacao === 'cards' ? '#3b82f6' : '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Cards
            </button>
            <button
              onClick={() => setVisualizacao('tabela')}
              style={{
                padding: '6px 12px',
                backgroundColor: visualizacao === 'tabela' ? '#3b82f6' : '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Tabela
  </button>
          </div>
        </div>

        {/* 6. Lista de Obras */}
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              color: '#94a3b8',
              fontSize: '14px',
              marginBottom: '8px',
            }}
          >
            Exibindo {obrasFiltradas.length} de {todasObras.length} obra(s)
          </div>
        </div>

        {visualizacao === 'cards' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
              gap: '20px',
            }}
          >
            {obrasFiltradas.map((obra) => (
              <Link
                key={obra.id}
                href={`/obras/${obra.id}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#020617',
                    border: `2px solid ${
                      obra.situacaoConformidade === 'com-nc-aberta' ? '#dc2626' : '#1e293b'
                    }`,
                    borderRadius: '8px',
                    padding: '20px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6'
                    e.currentTarget.style.transform = 'translateY(-4px)'
                    e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor =
                      obra.situacaoConformidade === 'com-nc-aberta' ? '#dc2626' : '#1e293b'
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                  onContextMenu={(e) => handleContextMenu(e, obra.id)}
                >
                  {/* Indicador de Status */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: getStatusColor(obra.status),
                      border: '2px solid #020617',
                    }}
                  />
                  {obra.situacaoConformidade === 'com-nc-aberta' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '16px',
                        right: '32px',
                        fontSize: '20px',
                      }}
                    >
                      ⚠️
                    </div>
                  )}

                  {/* 6.1 Campos Mínimos */}
                  <h3
                    style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      marginBottom: '12px',
                      color: '#ffffff',
                      paddingRight: '40px',
                    }}
                  >
                    {obra.nome}
                  </h3>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Unidade / Local
                    </div>
                    <div style={{ color: '#cbd5e1', fontSize: '14px' }}>
                      {obra.unidade} - {obra.local}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Data de Início
                      </div>
                      <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                        {obra.dataInicio}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Término Previsto
                      </div>
                      <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                        {obra.dataTerminoPrevista}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <div
                      style={{
                        padding: '4px 8px',
                        backgroundColor: getStatusColor(obra.status),
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#ffffff',
                      }}
                    >
                      {getStatusLabel(obra.status)}
                    </div>
                    <div
                      style={{
                        padding: '4px 8px',
                        backgroundColor: getConformidadeColor(obra.situacaoConformidade),
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: '#ffffff',
                      }}
                    >
                      {getConformidadeLabel(obra.situacaoConformidade)}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Fiscal Responsável
                      </div>
                      <div style={{ color: '#cbd5e1', fontSize: '14px' }}>{obra.fiscal}</div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        Gestor do Contrato
                      </div>
                      <div style={{ color: '#cbd5e1', fontSize: '14px' }}>{obra.gestor}</div>
                    </div>
                  </div>

                  {/* 6.2 Barra de Progresso */}
                  {obra.percentualExecucao > 0 && (
                    <div style={{ marginTop: '12px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: '4px',
                        }}
                      >
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          Execução Física
                        </span>
                        <span
                          style={{
                            color: '#22c55e',
                            fontSize: '14px',
                            fontWeight: 'bold',
                          }}
                        >
                          {obra.percentualExecucao}%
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
                            width: `${obra.percentualExecucao}%`,
                            height: '100%',
                            backgroundColor: '#22c55e',
                            transition: 'width 0.3s',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Indicadores adicionais */}
                  <div
                    style={{
                      marginTop: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid #1e293b',
                      display: 'flex',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {obra.temAditivoPendente && (
                      <span
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#78350f',
                          color: '#fcd34d',
                          borderRadius: '4px',
                          fontSize: '10px',
                        }}
                      >
                        Aditivo Pendente
                      </span>
                    )}
                    {obra.ultimaMedicao !== '-' && (
                      <span
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#1e293b',
                          color: '#94a3b8',
                          borderRadius: '4px',
                          fontSize: '10px',
                        }}
                      >
                        Última Medição: {obra.ultimaMedicao}
                      </span>
                    )}
                  </div>
                </div>
</Link>
            ))}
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
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  minWidth: '1200px',
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#1e293b', borderBottom: '2px solid #334155' }}>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '250px',
                      }}
                    >
                      Obra
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '200px',
                      }}
                    >
                      Unidade / Local
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '120px',
                      }}
                    >
                      Data Início
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '120px',
                      }}
                    >
                      Término Previsto
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '120px',
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '180px',
                      }}
                    >
                      Fiscal / Gestor
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '120px',
                      }}
                    >
                      Execução
                    </th>
                    <th
                      style={{
                        padding: '12px 16px',
                        textAlign: 'left',
                        color: '#ffffff',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        minWidth: '130px',
                      }}
                    >
                      Conformidade
                    </th>
                  </tr>
                </thead>
              <tbody>
                {obrasFiltradas.map((obra, index) => (
                  <tr
                    key={obra.id}
                    onClick={() => {
                      window.location.href = `/obras/${obra.id}`
                    }}
                    style={{
                      backgroundColor: index % 2 === 0 ? '#020617' : '#0f172a',
                      borderBottom: '1px solid #1e293b',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#1e293b'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        index % 2 === 0 ? '#020617' : '#0f172a'
                    }}
                    onContextMenu={(e) => handleContextMenu(e, obra.id)}
                  >
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#ffffff',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{obra.nome}</span>
                        {obra.situacaoConformidade === 'com-nc-aberta' && (
                          <span style={{ fontSize: '16px' }}>⚠️</span>
                        )}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#cbd5e1',
                        fontSize: '14px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <div style={{ fontWeight: '500', marginBottom: '4px' }}>{obra.unidade}</div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>{obra.local}</div>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '500',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {obra.dataInicio}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '500',
                        verticalAlign: 'middle',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {obra.dataTerminoPrevista}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <span
                        style={{
                          padding: '4px 8px',
                          backgroundColor: getStatusColor(obra.status),
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          display: 'inline-block',
                        }}
                      >
                        {getStatusLabel(obra.status)}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        color: '#cbd5e1',
                        fontSize: '14px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <div style={{ marginBottom: '4px' }}>{obra.fiscal}</div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>{obra.gestor}</div>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            flex: 1,
                            minWidth: '60px',
                            maxWidth: '80px',
                            height: '8px',
                            backgroundColor: '#1e293b',
                            borderRadius: '4px',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${obra.percentualExecucao}%`,
                              height: '100%',
                              backgroundColor: '#22c55e',
                            }}
                          />
                        </div>
                        <span
                          style={{
                            color: '#22c55e',
                            fontSize: '13px',
                            fontWeight: 'bold',
                            minWidth: '40px',
                            textAlign: 'right',
                          }}
                        >
                          {obra.percentualExecucao}%
                        </span>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        verticalAlign: 'middle',
                      }}
                    >
                      <span
                        style={{
                          padding: '4px 8px',
                          backgroundColor: getConformidadeColor(obra.situacaoConformidade),
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          display: 'inline-block',
                        }}
                      >
                        {getConformidadeLabel(obra.situacaoConformidade)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {obrasFiltradas.length === 0 && (
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '48px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
            <div style={{ color: '#94a3b8', fontSize: '16px' }}>
              Nenhuma obra encontrada com os filtros selecionados.
            </div>
          </div>
        )}
      </main>
      
      {/* Menu de Contexto */}
      {contextMenu && currentProfile === 'gestor' && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            {
              label: 'Excluir Obra',
              icon: '🗑️',
              onClick: () => handleOpenDeleteModal(contextMenu.obraId),
              danger: true,
            },
          ]}
        />
      )}
      
      {/* Modal de Confirmação de Exclusão/Arquivamento */}
      {deleteModal && (
        <DeleteWorkModal
          obra={deleteModal.obra as Work}
          canDelete={deleteModal.canDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteModal(null)}
        />
      )}
    </div>
  )
}
