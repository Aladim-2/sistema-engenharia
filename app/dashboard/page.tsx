'use client'

import { useProfile } from '../contexts/ProfileContext'
import MenuGestor from '../components/MenuGestor'
import MenuFiscal from '../components/MenuFiscal'
import Link from 'next/link'

interface ObraDocumentacaoPendente {
  id: string
  nome: string
  endereco: string
  documentacoesPendentes: string[]
  link: string
}

export default function Dashboard() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'

  // Dados de exemplo - Obras com documentação pendente
  const obrasComDocumentacaoPendente: ObraDocumentacaoPendente[] = [
    {
      id: '1',
      nome: 'Obra Bairro Post Lução Caetano',
      endereco: 'Bairro Post Lução Caetano - Itabuna/BA',
      documentacoesPendentes: [
        'Designação Portaria do Fiscal',
        'Designação Portaria do Gestor',
        'ART - Anotação de Responsabilidade Técnica',
      ],
      link: '/obras/1',
    },
    {
      id: '2',
      nome: 'Pavimentação Rua das Flores',
      endereco: 'Rua das Flores, 456 - Centro',
      documentacoesPendentes: [
        'Seguro Garantia',
        'Laudo Técnico de Início',
      ],
      link: '/obras/2',
    },
    {
      id: '3',
      nome: 'Construção Escola Municipal',
      endereco: 'Rua Principal, 789 - Bairro Novo',
      documentacoesPendentes: [
        'Designação Portaria do Fiscal',
        'Alvará de Construção',
      ],
      link: '/obras/3',
    },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {currentProfile === 'gestor' ? <MenuGestor /> : <MenuFiscal />}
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
            Visão Geral
          </h1>
          <p style={{ color: '#cbd5e1', marginBottom: '16px' }}>
            Painel de comando único - Lei 14.133/2021
          </p>
        </div>

        {/* 1. IDENTIFICAÇÃO E CONTEXTO INSTITUCIONAL */}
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
                fontSize: '18px',
                fontWeight: 'bold',
                marginBottom: '16px',
                color: '#3b82f6',
              }}
            >
              1. Identificação e Contexto Institucional
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
              }}
            >
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Gestor Logado
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                  Valter Alves
                </div>
                <div style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                  Perfil: Gestor de Contratos
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Portaria de Nomeação
                </div>
                <div style={{ color: '#ffffff', fontSize: '14px' }}>
                  Portaria nº 123/2024
                </div>
                <div style={{ color: '#22c55e', fontSize: '12px', marginTop: '4px' }}>
                  ✓ Válida e Ativa
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Unidade Gestora
                </div>
                <div style={{ color: '#ffffff', fontSize: '14px' }}>
                  Secretaria de Obras
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Contratos sob Responsabilidade
                </div>
                <div style={{ color: '#3b82f6', fontSize: '24px', fontWeight: 'bold' }}>
                  12
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#1e3a8a',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#cbd5e1',
              }}
            >
              <strong>Base Legal:</strong> Art. 8º e Art. 117 - Lei 14.133/2021
            </div>
          </div>
        </section>

        {/* 2. RESUMO EXECUTIVO (STATUS GERAL) */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            2. Resumo Executivo (Status Geral)
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3b82f6'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1e293b'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Contratos Ativos
              </div>
              <div style={{ color: '#22c55e', fontSize: '32px', fontWeight: 'bold' }}>
                8
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#dc2626'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1e293b'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Contratos em Atraso
              </div>
              <div style={{ color: '#dc2626', fontSize: '32px', fontWeight: 'bold' }}>
                2
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#f59e0b'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1e293b'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Em Fase de Medição
              </div>
              <div style={{ color: '#f59e0b', fontSize: '32px', fontWeight: 'bold' }}>
                5
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#ef4444'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1e293b'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Não Conformidades Abertas
              </div>
              <div style={{ color: '#ef4444', fontSize: '32px', fontWeight: 'bold' }}>
                7
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#f59e0b'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1e293b'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Próximos do Vencimento
              </div>
              <div style={{ color: '#f59e0b', fontSize: '32px', fontWeight: 'bold' }}>
                3
              </div>
            </div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '20px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Valor Global Contratado
              </div>
              <div style={{ color: '#3b82f6', fontSize: '20px', fontWeight: 'bold' }}>
                R$ 45.200.000,00
              </div>
              <div
                style={{
                  color: '#22c55e',
                  fontSize: '14px',
                  marginTop: '8px',
                }}
              >
                Executado: R$ 28.500.000,00 (63%)
              </div>
            </div>
          </div>
        </section>

        {/* NOVA SEÇÃO: OBRAS COM DOCUMENTAÇÃO PENDENTE */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            Obras com Documentação Pendente
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            {obrasComDocumentacaoPendente.length === 0 ? (
              <p style={{ color: '#94a3b8', textAlign: 'center', padding: '20px' }}>
                Nenhuma obra com documentação pendente.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {obrasComDocumentacaoPendente.map((obra) => (
                  <div
                    key={obra.id}
                    style={{
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      padding: '20px',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3b82f6'
                      e.currentTarget.style.backgroundColor = '#1e293b'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#334155'
                      e.currentTarget.style.backgroundColor = '#0f172a'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '12px',
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <h3
                          style={{
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                            marginBottom: '8px',
                          }}
                        >
                          {obra.nome}
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '12px' }}>
                          {obra.endereco}
                        </p>
                        <div style={{ marginTop: '12px' }}>
                          <div
                            style={{
                              color: '#f59e0b',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              marginBottom: '8px',
                            }}
                          >
                            📄 Documentações Pendentes:
                          </div>
                          <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1' }}>
                            {obra.documentacoesPendentes.map((doc, index) => (
                              <li key={index} style={{ marginBottom: '6px', fontSize: '14px' }}>
                                {doc}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <Link
                        href={obra.link}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#3b82f6',
                          color: '#ffffff',
                          borderRadius: '6px',
                          textDecoration: 'none',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          whiteSpace: 'nowrap',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#2563eb'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#3b82f6'
                        }}
                      >
                        Acessar Obra →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. ANDAMENTO FÍSICO E FINANCEIRO CONSOLIDADO */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            3. Andamento Físico e Financeiro Consolidado
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px',
              }}
            >
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span style={{ color: '#cbd5e1' }}>Avanço Físico Médio</span>
                    <span style={{ color: '#22c55e', fontWeight: 'bold' }}>68%</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: '12px',
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: '68%',
                        height: '100%',
                        backgroundColor: '#22c55e',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span style={{ color: '#cbd5e1' }}>Avanço Financeiro Médio</span>
                    <span style={{ color: '#3b82f6', fontWeight: 'bold' }}>63%</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: '12px',
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: '63%',
                        height: '100%',
                        backgroundColor: '#3b82f6',
                      }}
                    />
                  </div>
                </div>
              </div>
              <div>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    marginBottom: '12px',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Análise de Desvio
                  </div>
                  <div style={{ color: '#f59e0b', fontSize: '14px', fontWeight: 'bold' }}>
                    ⚠️ Físico 5% acima do Financeiro
                  </div>
                  <div style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>
                    Risco de desequilíbrio detectado
                  </div>
                </div>
                <div
                  style={{
                    padding: '12px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  <strong>Base Legal:</strong> Art. 117 e Art. 23 - Lei 14.133/2021
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. ALERTAS CRÍTICOS E PENDÊNCIAS */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            4. Alertas Críticos e Pendências
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#7f1d1d',
                  border: '1px solid #dc2626',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#991b1b'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#7f1d1d'
                }}
              >
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                    ⚠️ Não Conformidades Abertas: 7
                  </div>
                  <div style={{ color: '#fca5a5', fontSize: '12px' }}>
                    3 com prazo de correção vencido
                  </div>
                </div>
                <div style={{ color: '#dc2626', fontSize: '20px' }}>→</div>
              </div>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#92400e'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#78350f'
                }}
              >
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                    📋 Medições Pendentes de Validação: 5
                  </div>
                  <div style={{ color: '#fcd34d', fontSize: '12px' }}>
                    Aguardando aprovação do gestor
                  </div>
                </div>
                <div style={{ color: '#f59e0b', fontSize: '20px' }}>→</div>
              </div>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#1e3a8a',
                  border: '1px solid #3b82f6',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e40af'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e3a8a'
                }}
              >
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                    📄 Documentos Obrigatórios Ausentes: {obrasComDocumentacaoPendente.length}
                  </div>
                  <div style={{ color: '#93c5fd', fontSize: '12px' }}>
                    {obrasComDocumentacaoPendente.length} obra(s) com documentação pendente
                  </div>
                </div>
                <div style={{ color: '#3b82f6', fontSize: '20px' }}>→</div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. LINHA DO TEMPO CONTRATUAL */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            5. Linha do Tempo Contratual (Visão Macro)
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div style={{ position: 'relative', paddingLeft: '40px' }}>
              {/* Timeline */}
              <div
                style={{
                  position: 'absolute',
                  left: '20px',
                  top: '0',
                  bottom: '0',
                  width: '2px',
                  backgroundColor: '#3b82f6',
                }}
              />
              {/* Timeline Items */}
              {[
                { label: 'Ordem de Serviço', date: '01/01/2024', status: 'completed' },
                { label: 'Marco Zero', date: '15/01/2024', status: 'completed' },
                { label: 'Medições Realizadas', date: 'Contínuo', status: 'in-progress' },
                { label: 'Aditivos', date: '2 realizados', status: 'pending' },
                { label: 'Recebimento Provisório', date: 'Previsto: 15/12/2024', status: 'pending' },
              ].map((item, index) => (
                <div
                  key={index}
                  style={{
                    position: 'relative',
                    marginBottom: '24px',
                    paddingLeft: '20px',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '-28px',
                      top: '4px',
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor:
                        item.status === 'completed'
                          ? '#22c55e'
                          : item.status === 'in-progress'
                          ? '#f59e0b'
                          : '#64748b',
                      border: '3px solid #020617',
                    }}
                  />
                  <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                    {item.label}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '12px' }}>{item.date}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. COMUNICAÇÃO E REGISTROS OFICIAIS */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            6. Comunicação e Registros Oficiais
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { label: 'Comunicações Técnicas', count: 45, icon: '📧' },
              { label: 'Notificações', count: 12, icon: '📬' },
              { label: 'Atas de Reunião', count: 28, icon: '📝' },
              { label: 'Relatórios Mensais', count: 8, icon: '📊' },
              { label: 'Evidências Fotográficas', count: 156, icon: '📷' },
            ].map((item, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: '#020617',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '20px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>{item.icon}</div>
                <div style={{ color: '#3b82f6', fontSize: '24px', fontWeight: 'bold' }}>
                  {item.count}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. INDICADORES DE DESEMPENHO (KPIs) */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            7. Indicadores de Desempenho (KPIs)
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { label: 'Contratos no Prazo', value: '83%', color: '#22c55e' },
              { label: 'NCs Resolvidas no Prazo', value: '71%', color: '#f59e0b' },
              { label: 'Tempo Médio de Resposta', value: '2.5 dias', color: '#3b82f6' },
              { label: 'Aderência ao Cronograma', value: '68%', color: '#22c55e' },
            ].map((kpi, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: '#020617',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '20px',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  {kpi.label}
                </div>
                <div
                  style={{
                    color: kpi.color,
                    fontSize: '32px',
                    fontWeight: 'bold',
                  }}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 8. CONFORMIDADE LEGAL E TRANSPARÊNCIA */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            8. Conformidade Legal e Transparência
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '20px',
              }}
            >
              {[
                { label: 'Publicações Obrigatórias', status: 'Conforme', color: '#22c55e' },
                { label: 'Documentos para Auditoria', status: 'Disponível', color: '#22c55e' },
                { label: 'Registros Íntegros', status: '100%', color: '#22c55e' },
                { label: 'Trilhas de Auditoria', status: 'Ativas', color: '#22c55e' },
              ].map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    {item.label}
                  </div>
                  <div style={{ color: item.color, fontWeight: 'bold' }}>{item.status}</div>
                </div>
              ))}
            </div>
            <div
              style={{
                padding: '16px',
                backgroundColor: '#1e3a8a',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div style={{ fontSize: '24px' }}>✅</div>
              <div>
                <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                  Status Geral: Contrato Conforme
                </div>
                <div style={{ color: '#cbd5e1', fontSize: '12px' }}>
                  Base Legal: Art. 5º - Lei 14.133/2021
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. AÇÕES RÁPIDAS DO GESTOR */}
        <section style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            9. Ações Rápidas do Gestor
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
            }}
          >
            {[
              { label: 'Emitir Comunicação', icon: '📧', color: '#3b82f6' },
              { label: 'Registrar Ocorrência', icon: '📝', color: '#f59e0b' },
              { label: 'Solicitar Correção', icon: '⚠️', color: '#dc2626' },
              { label: 'Validar Medição', icon: '✅', color: '#22c55e' },
              { label: 'Abrir Relatório', icon: '📊', color: '#8b5cf6' },
              { label: 'Encaminhar Controle', icon: '📤', color: '#06b6d4' },
            ].map((action, index) => (
              <button
                key={index}
                style={{
                  padding: '16px',
                  backgroundColor: '#020617',
                  border: `2px solid ${action.color}`,
                  borderRadius: '8px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = action.color
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#020617'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <span style={{ fontSize: '24px' }}>{action.icon}</span>
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
