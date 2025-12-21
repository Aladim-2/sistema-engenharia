'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getDocumentsByWork, getWorkFacts, deleteWork } from '../../lib/storage'
import { Work, WorkDocument } from '../../lib/types'

export default function ObraTemplate() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  // Buscar dados reais do storage
  const obra = getWork(id)
  const documentos = getDocumentsByWork(id)
  const facts = getWorkFacts(id)

  const handleDelete = () => {
    if (!obra) return

    const confirmar = window.confirm(
      `⚠️ ATENÇÃO: Deseja realmente excluir a obra "${obra.nome}"?\n\n` +
      `Esta ação irá excluir:\n` +
      `• A obra\n` +
      `• Todos os documentos vinculados\n` +
      `• Todos os diários de obra\n` +
      `• Todas as informações relacionadas\n\n` +
      `Esta ação NÃO pode ser desfeita!`
    )

    if (confirmar) {
      deleteWork(id)
      alert('✅ Obra excluída com sucesso!')
      router.push('/obras/consolidadas')
    }
  }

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
              href="/obras"
              style={{
                color: '#3b82f6',
                textDecoration: 'none',
                fontSize: '14px',
              }}
            >
              ← Voltar para lista de obras
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'consolidada':
        return '#22c55e'
      case 'em-validacao':
        return '#f59e0b'
      case 'rascunho':
        return '#64748b'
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

  const getDocumentLabel = (type: string) => {
    const labels: Record<string, string> = {
      DFD_DOD: 'DOD – Documento de Oficialização da Demanda',
      ETP: 'ETP – Estudo Técnico Preliminar',
      RISCOS: 'Análise / Mapa de Riscos da Contratação',
      DOTACAO: 'Dotação / Reserva Orçamentária',
      PORTARIA_GESTOR: 'Portaria de Designação do Gestor e Fiscal',
      PORTARIA_FISCAL: 'ART / RRT',
      CONTRATO: 'Contrato Administrativo / Instrumento Contratual',
      TR_PROJETO: 'Termo de Referência (TR) ou Projeto',
    }
    return labels[type] || type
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
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <Link
              href="/obras/consolidadas"
              style={{
                color: '#3b82f6',
                textDecoration: 'none',
                fontSize: '14px',
                display: 'inline-block',
              }}
            >
              ← Voltar para lista de obras
            </Link>
            <button
              onClick={handleDelete}
              style={{
                padding: '8px 16px',
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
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
              🗑️ Excluir Obra
            </button>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginTop: '16px',
            }}
          >
            <div>
              <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>
                {obra.nome}
              </h1>
              <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
                {obra.unidade} - {obra.local}
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  backgroundColor: '#1e293b',
                  border: `1px solid ${getStatusColor(obra.status)}`,
                  borderRadius: '6px',
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: getStatusColor(obra.status),
                  }}
                />
                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>
                  {getStatusLabel(obra.status)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Template da Obra - Dados Mestres */}
        <section style={{ marginBottom: '32px' }}>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 'bold',
                marginBottom: '20px',
                color: '#ffffff',
              }}
            >
              📋 Dados Mestres da Obra
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
              }}
            >
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Nome da Obra
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                  {obra.nome}
                </div>
              </div>

              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Unidade / Órgão / Secretaria
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                  {obra.unidade}
                </div>
              </div>

              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Local
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px' }}>{obra.local}</div>
              </div>

              {obra.endereco && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Endereço Administrativo
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>{obra.endereco}</div>
                </div>
              )}

              {obra.disciplinas && obra.disciplinas.length > 0 && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Tipo de Engenharia
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {obra.disciplinas.map((disc, idx) => (
                      <span
                        key={idx}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#1e3a8a',
                          borderRadius: '4px',
                          fontSize: '12px',
                          textTransform: 'capitalize',
                        }}
                      >
                        {disc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {obra.dataInicioPrevista && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Data Prevista de Início
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>
                    {new Date(obra.dataInicioPrevista).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              )}

              {obra.dataTerminoPrevista && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Data Prevista de Término
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>
                    {new Date(obra.dataTerminoPrevista).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              )}

              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Tipo de Medição
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px' }}>
                  {obra.tipoMedicao === 'unica' ? 'Medição Única (100%)' : 'Medição Parcial / Faseada'}
                </div>
              </div>

              {(obra.latitude || obra.longitude) && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Coordenadas Geográficas
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>
                    {obra.latitude && obra.longitude
                      ? `${obra.latitude}, ${obra.longitude}`
                      : '-'}
                  </div>
                </div>
              )}

              {obra.estruturaFinanceira && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Estrutura Financeira
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>{obra.estruturaFinanceira}</div>
                </div>
              )}

              {obra.estruturaTecnica && (
                <div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Observações Iniciais do Gestor
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '16px' }}>{obra.estruturaTecnica}</div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Informações do Contrato (Fonte Única) */}
        {facts.contract && (
          <section style={{ marginBottom: '32px' }}>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '24px',
              }}
            >
              <h2
                style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  marginBottom: '20px',
                  color: '#ffffff',
                }}
              >
                📄 Informações do Contrato (Fonte Única)
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '20px',
                }}
              >
                {facts.contract.number && (
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Número do Contrato
                    </div>
                    <div style={{ color: '#3b82f6', fontSize: '16px', fontWeight: 'bold' }}>
                      {facts.contract.number}
                    </div>
                  </div>
                )}

                {facts.contract.startDate && (
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Data de Início do Contrato
                    </div>
                    <div style={{ color: '#ffffff', fontSize: '16px' }}>
                      {typeof facts.contract.startDate === 'string'
                        ? new Date(facts.contract.startDate).toLocaleDateString('pt-BR')
                        : facts.contract.startDate}
                    </div>
                  </div>
                )}

                {facts.contract.endDate && (
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Data de Término do Contrato
                    </div>
                    <div style={{ color: '#ffffff', fontSize: '16px' }}>
                      {typeof facts.contract.endDate === 'string'
                        ? new Date(facts.contract.endDate).toLocaleDateString('pt-BR')
                        : facts.contract.endDate}
                    </div>
                  </div>
                )}

                {facts.contract.value && (
                  <div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Valor do Contrato
                    </div>
                    <div style={{ color: '#22c55e', fontSize: '16px', fontWeight: 'bold' }}>
                      R$ {typeof facts.contract.value === 'number' ? facts.contract.value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : facts.contract.value}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Repositório de Documentos */}
        <section style={{ marginBottom: '32px' }}>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 'bold',
                marginBottom: '20px',
                color: '#ffffff',
              }}
            >
              📁 Repositório Oficial do Gestor
            </h2>

            {documentos.length === 0 ? (
              <p style={{ color: '#94a3b8', padding: '20px', textAlign: 'center' }}>
                Nenhum documento anexado ainda.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {documentos.map((doc: WorkDocument) => (
                  <div
                    key={doc.id}
                    style={{
                      padding: '16px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                        {getDocumentLabel(doc.type)}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                        {doc.fileName}
                      </div>
                      <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: '#64748b' }}>
                        {doc.numero && <span>Nº {doc.numero}</span>}
                        <span>Versão: {doc.version}</span>
                        <span>
                          {doc.status === 'validado'
                            ? '✓ Validado'
                            : doc.status === 'rejeitado'
                            ? '✗ Rejeitado'
                            : '⏳ Enviado'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {doc.arquivoUrl && (
                        <a
                          href={doc.arquivoUrl}
                          download
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#3b82f6',
                            color: '#ffffff',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            fontSize: '12px',
                          }}
                        >
                          Download
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Informações de Criação */}
        <section>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2
              style={{
                fontSize: '20px',
                fontWeight: 'bold',
                marginBottom: '20px',
                color: '#ffffff',
              }}
            >
              ℹ️ Informações do Registro
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
              }}
            >
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Data de Criação
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px' }}>
                  {obra.createdAt
                    ? new Date(obra.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                </div>
              </div>

              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Última Atualização
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px' }}>
                  {obra.updatedAt
                    ? new Date(obra.updatedAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                </div>
              </div>

              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  ID da Obra
                </div>
                <div style={{ color: '#64748b', fontSize: '14px', fontFamily: 'monospace' }}>
                  {obra.id}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </LayoutComMenu>
  )
}
