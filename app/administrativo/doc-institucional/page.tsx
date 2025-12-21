'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'

interface DocumentoInstitucional {
  id: string
  tipo: 'manual' | 'diretriz' | 'politica' | 'codigo-etica' | 'pop' | 'outro'
  titulo: string
  descricao: string
  versao: string
  dataPublicacao: string
  dataAtualizacao: string
  responsavel: string
  arquivoUrl?: string
  historicoVersoes: Array<{
    versao: string
    data: string
    responsavel: string
    alteracoes: string
  }>
}

const tiposDocumento = {
  manual: 'Manual Interno',
  diretriz: 'Diretriz de Fiscalização',
  politica: 'Política de Integridade',
  'codigo-etica': 'Código de Ética',
  pop: 'Procedimento Operacional Padrão (POP)',
  outro: 'Outro',
}

const documentos: DocumentoInstitucional[] = [
  {
    id: 'manual-fiscalizacao',
    tipo: 'manual',
    titulo: 'Manual de Fiscalização de Obras',
    descricao: 'Manual completo para fiscalização de obras públicas e privadas',
    versao: '1.0',
    dataPublicacao: '2024-01-01',
    dataAtualizacao: '2024-01-01',
    responsavel: 'Diretoria de Engenharia',
    historicoVersoes: [
      {
        versao: '1.0',
        data: '2024-01-01',
        responsavel: 'Diretoria de Engenharia',
        alteracoes: 'Versão inicial',
      },
    ],
  },
  {
    id: 'diretriz-fiscalizacao',
    tipo: 'diretriz',
    titulo: 'Diretrizes de Fiscalização - Lei 14.133/2021',
    descricao: 'Diretrizes para fiscalização conforme Lei 14.133/2021',
    versao: '1.0',
    dataPublicacao: '2024-01-01',
    dataAtualizacao: '2024-01-01',
    responsavel: 'Diretoria de Engenharia',
    historicoVersoes: [
      {
        versao: '1.0',
        data: '2024-01-01',
        responsavel: 'Diretoria de Engenharia',
        alteracoes: 'Versão inicial',
      },
    ],
  },
  {
    id: 'politica-integridade',
    tipo: 'politica',
    titulo: 'Política de Integridade Institucional',
    descricao: 'Política de integridade e compliance da instituição',
    versao: '1.0',
    dataPublicacao: '2024-01-01',
    dataAtualizacao: '2024-01-01',
    responsavel: 'Diretoria de Compliance',
    historicoVersoes: [
      {
        versao: '1.0',
        data: '2024-01-01',
        responsavel: 'Diretoria de Compliance',
        alteracoes: 'Versão inicial',
      },
    ],
  },
  {
    id: 'codigo-etica',
    tipo: 'codigo-etica',
    titulo: 'Código de Ética Profissional',
    descricao: 'Código de ética para profissionais de engenharia e fiscalização',
    versao: '1.0',
    dataPublicacao: '2024-01-01',
    dataAtualizacao: '2024-01-01',
    responsavel: 'Conselho de Ética',
    historicoVersoes: [
      {
        versao: '1.0',
        data: '2024-01-01',
        responsavel: 'Conselho de Ética',
        alteracoes: 'Versão inicial',
      },
    ],
  },
]

export default function DocumentoInstitucional() {
  const { profile } = useProfile()
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')
  const [documentoSelecionado, setDocumentoSelecionado] = useState<string | null>(null)
  const [termoBusca, setTermoBusca] = useState<string>('')

  const documentosFiltrados = documentos.filter((doc) => {
    if (filtroTipo !== 'todos' && doc.tipo !== filtroTipo) return false
    if (termoBusca && !doc.titulo.toLowerCase().includes(termoBusca.toLowerCase()) && !doc.descricao.toLowerCase().includes(termoBusca.toLowerCase()))
      return false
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
            🏛️ Documento Institucional
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Centralizar documentos oficiais da instituição.
            <br />
            <strong>Conteúdo:</strong> Manuais internos, diretrizes de fiscalização, política de integridade, código de
            ética, procedimentos operacionais padrão (POP)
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
              📋 REGRA OBRIGATÓRIA
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Documentos devem ter versão, data, responsável e histórico de versões obrigatório. Todos os documentos
              são versionados e rastreáveis.
            </p>
          </div>
        </div>

        {/* Busca e Filtros */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Buscar Documento
              </label>
              <input
                type="text"
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
                placeholder="Digite o título ou descrição do documento..."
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
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Filtrar por Tipo
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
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
                <option value="todos">Todos os Tipos</option>
                {Object.entries(tiposDocumento).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Documentos */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Documentos Institucionais
          </h2>
          {documentosFiltrados.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum documento encontrado com os filtros aplicados.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {documentosFiltrados.map((doc) => (
                <div
                  key={doc.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: documentoSelecionado === doc.id ? '2px solid #3b82f6' : '1px solid #334155',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => setDocumentoSelecionado(documentoSelecionado === doc.id ? null : doc.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#1e3a8a',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {tiposDocumento[doc.tipo as keyof typeof tiposDocumento]}
                        </span>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#334155',
                            borderRadius: '4px',
                            fontSize: '12px',
                            color: '#ffffff',
                          }}
                        >
                          Versão {doc.versao}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {new Date(doc.dataPublicacao).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                        {doc.titulo}
                      </h3>
                      <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{doc.descricao}</p>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        <div>
                          <strong>Responsável:</strong> {doc.responsavel}
                        </div>
                        <div>
                          <strong>Última Atualização:</strong> {new Date(doc.dataAtualizacao).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: '20px',
                        color: documentoSelecionado === doc.id ? '#3b82f6' : '#64748b',
                        transition: 'transform 0.2s',
                        transform: documentoSelecionado === doc.id ? 'rotate(90deg)' : 'rotate(0deg)',
                      }}
                    >
                      ▶
                    </div>
                  </div>

                  {documentoSelecionado === doc.id && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: '#1e293b',
                        borderRadius: '6px',
                        border: '1px solid #334155',
                      }}
                    >
                      <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                        Histórico de Versões
                      </h4>
                      <div style={{ display: 'grid', gap: '8px' }}>
                        {doc.historicoVersoes.map((versao, index) => (
                          <div
                            key={index}
                            style={{
                              padding: '12px',
                              backgroundColor: '#020617',
                              borderRadius: '4px',
                              border: '1px solid #334155',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                              <div>
                                <div style={{ color: '#ffffff', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
                                  Versão {versao.versao}
                                </div>
                                <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                                  {new Date(versao.data).toLocaleDateString('pt-BR')} | {versao.responsavel}
                                </div>
                              </div>
                            </div>
                            <div style={{ color: '#cbd5e1', fontSize: '12px' }}>
                              <strong>Alterações:</strong> {versao.alteracoes}
                            </div>
                          </div>
                        ))}
                      </div>
                      {doc.arquivoUrl && (
                        <div style={{ marginTop: '12px' }}>
                          <a
                            href={doc.arquivoUrl}
                            download
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#3b82f6',
                              color: '#ffffff',
                              borderRadius: '6px',
                              textDecoration: 'none',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              display: 'inline-block',
                            }}
                          >
                            📥 Download Documento
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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
            "Nenhum valor nasce no sistema.
            <br />
            Nenhum cálculo é inventado.
            <br />
            Tudo vem do contrato.
            <br />
            Tudo é rastreável.
            <br />
            Tudo é auditável."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Regra de Ouro - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}


