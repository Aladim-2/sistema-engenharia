'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState } from 'react'

interface Norma {
  id: string
  tipo: 'lei' | 'decreto' | 'norma-tecnica' | 'nr' | 'abnt'
  numero: string
  titulo: string
  descricao: string
  dataPublicacao: string
  orgaoEmissor: string
  aplicavelA: 'obras-publicas' | 'obras-privadas' | 'ambas'
  artigos?: string[]
  vinculacoes: Array<{
    tipo: 'contrato' | 'nc' | 'checklist' | 'fiscalizacao'
    id: string
    descricao: string
  }>
}

const normas: Norma[] = [
  {
    id: 'lei-14133-2021',
    tipo: 'lei',
    numero: 'Lei nº 14.133/2021',
    titulo: 'Lei de Licitações e Contratos',
    descricao: 'Lei Geral de Licitações e Contratos Administrativos',
    dataPublicacao: '2021-04-01',
    orgaoEmissor: 'Presidência da República',
    aplicavelA: 'obras-publicas',
    artigos: ['Art. 8º', 'Art. 11', 'Art. 117', 'Art. 141', 'Art. 145', 'Art. 174'],
    vinculacoes: [],
  },
  {
    id: 'decreto-14521-2021',
    tipo: 'decreto',
    numero: 'Decreto nº 14.521/2021',
    titulo: 'Regulamentação da Lei 14.133/2021',
    descricao: 'Decreto que regulamenta a Lei de Licitações e Contratos',
    dataPublicacao: '2021-04-01',
    orgaoEmissor: 'Presidência da República',
    aplicavelA: 'obras-publicas',
    vinculacoes: [],
  },
  {
    id: 'nr-18',
    tipo: 'nr',
    numero: 'NR-18',
    titulo: 'Condições e Meio Ambiente de Trabalho na Indústria da Construção',
    descricao: 'Norma Regulamentadora do MTE para construção',
    dataPublicacao: '2020-01-01',
    orgaoEmissor: 'MTE - Ministério do Trabalho e Emprego',
    aplicavelA: 'ambas',
    vinculacoes: [],
  },
  {
    id: 'nr-10',
    tipo: 'nr',
    numero: 'NR-10',
    titulo: 'Segurança em Instalações e Serviços em Eletricidade',
    descricao: 'Norma Regulamentadora do MTE para instalações elétricas',
    dataPublicacao: '2020-01-01',
    orgaoEmissor: 'MTE - Ministério do Trabalho e Emprego',
    aplicavelA: 'ambas',
    vinculacoes: [],
  },
  {
    id: 'nr-32',
    tipo: 'nr',
    numero: 'NR-32',
    titulo: 'Segurança e Saúde no Trabalho em Estabelecimentos de Saúde',
    descricao: 'Norma Regulamentadora do MTE para estabelecimentos de saúde',
    dataPublicacao: '2020-01-01',
    orgaoEmissor: 'MTE - Ministério do Trabalho e Emprego',
    aplicavelA: 'ambas',
    vinculacoes: [],
  },
  {
    id: 'nr-06',
    tipo: 'nr',
    numero: 'NR-06',
    titulo: 'Equipamento de Proteção Individual - EPI',
    descricao: 'Norma Regulamentadora do MTE para EPI',
    dataPublicacao: '2020-01-01',
    orgaoEmissor: 'MTE - Ministério do Trabalho e Emprego',
    aplicavelA: 'ambas',
    vinculacoes: [],
  },
  {
    id: 'nr-01',
    tipo: 'nr',
    numero: 'NR-01',
    titulo: 'Disposições Gerais e Gerenciamento de Riscos Ocupacionais',
    descricao: 'Norma Regulamentadora do MTE para gerenciamento de riscos',
    dataPublicacao: '2020-01-01',
    orgaoEmissor: 'MTE - Ministério do Trabalho e Emprego',
    aplicavelA: 'ambas',
    vinculacoes: [],
  },
]

export default function BaseLegal() {
  const { profile } = useProfile()
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')
  const [filtroAplicavel, setFiltroAplicavel] = useState<string>('todas')
  const [normaSelecionada, setNormaSelecionada] = useState<string | null>(null)
  const [termoBusca, setTermoBusca] = useState<string>('')

  const tiposNorma = {
    lei: 'Lei',
    decreto: 'Decreto',
    'norma-tecnica': 'Norma Técnica',
    nr: 'Norma Regulamentadora (NR)',
    abnt: 'ABNT',
  }

  const normasFiltradas = normas.filter((norma) => {
    if (filtroTipo !== 'todos' && norma.tipo !== filtroTipo) return false
    if (filtroAplicavel !== 'todas' && norma.aplicavelA !== filtroAplicavel && norma.aplicavelA !== 'ambas')
      return false
    if (termoBusca && !norma.titulo.toLowerCase().includes(termoBusca.toLowerCase()) && !norma.numero.toLowerCase().includes(termoBusca.toLowerCase()))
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
            ⚖️ Base Legal
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Centralizar toda a legislação aplicável ao sistema.
            <br />
            <strong>Conteúdo:</strong> Lei 14.133/2021, leis complementares, decretos, normas técnicas (ABNT, NRs)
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
              📋 FUNCIONALIDADE
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Consulta e vinculação normativa a contratos, NCs, checklists e fiscalizações. Todas as normas são
              aplicáveis a obras públicas e privadas conforme o caso.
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
                Buscar Norma
              </label>
              <input
                type="text"
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
                placeholder="Digite o número ou título da norma..."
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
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
                  {Object.entries(tiposNorma).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Aplicável a
                </label>
                <select
                  value={filtroAplicavel}
                  onChange={(e) => setFiltroAplicavel(e.target.value)}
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
                  <option value="todas">Todas</option>
                  <option value="obras-publicas">Obras Públicas</option>
                  <option value="obras-privadas">Obras Privadas</option>
                  <option value="ambas">Ambas</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Normas */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Legislação Aplicável
          </h2>
          {normasFiltradas.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhuma norma encontrada com os filtros aplicados.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {normasFiltradas.map((norma) => (
                <div
                  key={norma.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: normaSelecionada === norma.id ? '2px solid #3b82f6' : '1px solid #334155',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => setNormaSelecionada(normaSelecionada === norma.id ? null : norma.id)}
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
                          {tiposNorma[norma.tipo as keyof typeof tiposNorma]}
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
                          {norma.aplicavelA === 'obras-publicas'
                            ? 'Obras Públicas'
                            : norma.aplicavelA === 'obras-privadas'
                            ? 'Obras Privadas'
                            : 'Ambas'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                        {norma.numero} - {norma.titulo}
                      </h3>
                      <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{norma.descricao}</p>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        <div>
                          <strong>Órgão Emissor:</strong> {norma.orgaoEmissor}
                        </div>
                        <div>
                          <strong>Data de Publicação:</strong> {new Date(norma.dataPublicacao).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: '20px',
                        color: normaSelecionada === norma.id ? '#3b82f6' : '#64748b',
                        transition: 'transform 0.2s',
                        transform: normaSelecionada === norma.id ? 'rotate(90deg)' : 'rotate(0deg)',
                      }}
                    >
                      ▶
                    </div>
                  </div>

                  {normaSelecionada === norma.id && (
                    <div
                      style={{
                        marginTop: '16px',
                        padding: '16px',
                        backgroundColor: '#1e293b',
                        borderRadius: '6px',
                        border: '1px solid #334155',
                      }}
                    >
                      {norma.artigos && norma.artigos.length > 0 && (
                        <div style={{ marginBottom: '12px' }}>
                          <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#3b82f6' }}>
                            Artigos Relevantes:
                          </h4>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {norma.artigos.map((artigo, index) => (
                              <span
                                key={index}
                                style={{
                                  padding: '4px 8px',
                                  backgroundColor: '#1e3a8a',
                                  borderRadius: '4px',
                                  fontSize: '11px',
                                  color: '#ffffff',
                                }}
                              >
                                {artigo}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {norma.vinculacoes.length > 0 && (
                        <div>
                          <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#3b82f6' }}>
                            Vinculações:
                          </h4>
                          <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '12px', lineHeight: '1.8' }}>
                            {norma.vinculacoes.map((vinculo, index) => (
                              <li key={index}>
                                {vinculo.tipo}: {vinculo.descricao}
                              </li>
                            ))}
                          </ul>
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


