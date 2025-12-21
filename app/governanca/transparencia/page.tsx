'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useState } from 'react'

export default function TransparenciaPNCP() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null)

  const secoes = [
    {
      id: 'origem-documental',
      titulo: 'Origem Documental Explícita',
      descricao: 'Todos os dados publicados devem ter origem no contrato ou planilha contratual',
      regras: [
        'Valores devem vir exclusivamente do instrumento contratual',
        'Planilha importada é a fonte única da verdade',
        'Nenhum valor pode ser exibido sem lastro documental',
        'Rastreabilidade completa obrigatória',
      ],
    },
    {
      id: 'consistencia',
      titulo: 'Consistência entre Documentos',
      descricao: 'Garantir coerência entre contrato, orçamento, boletim de medição e pagamento',
      regras: [
        'Contrato = Orçamento = Boletim de Medição = Pagamento',
        'Valores devem ser idênticos em todos os documentos',
        'Nenhuma divergência permitida',
        'Sistema valida automaticamente a consistência',
      ],
    },
    {
      id: 'proibicoes',
      titulo: 'Proibições Absolutas',
      descricao: 'Valores que NÃO podem ser publicados no PNCP',
      regras: [
        'Valores recalculados automaticamente',
        'Médias criadas pelo sistema',
        'Bases de cálculo derivadas',
        'Valores sem origem no instrumento contratual',
        'Valores inferidos ou estimados',
      ],
    },
    {
      id: 'rastreabilidade',
      titulo: 'Rastreabilidade Completa',
      descricao: 'Todo valor publicado deve ter rastreabilidade completa',
      regras: [
        'Identificação do documento de origem',
        'Data e hora da importação',
        'Usuário responsável pela importação',
        'Hash de verificação do arquivo',
        'Histórico de alterações (se aplicável)',
      ],
    },
  ]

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
            👁️ Transparência (PNCP)
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Garantir que todos os dados publicados sejam coerentes, auditáveis e
            publicáveis, conforme exigido pela Lei 14.133/2021.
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
              ⚠️ REGRA CRÍTICA
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              <strong>
                Nenhum valor pode ser exibido ou publicado no PNCP se não existir no instrumento contratual ou na
                planilha importada.
              </strong>
            </p>
          </div>
        </div>

        {/* Seções */}
        <div style={{ display: 'grid', gap: '16px' }}>
          {secoes.map((secao) => (
            <div
              key={secao.id}
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: selectedSection === secao.id ? '2px solid #3b82f6' : '1px solid #334155',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onClick={() => setSelectedSection(selectedSection === secao.id ? null : secao.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>
                    {secao.titulo}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>{secao.descricao}</p>
                </div>
                <div
                  style={{
                    fontSize: '20px',
                    color: selectedSection === secao.id ? '#3b82f6' : '#64748b',
                    transition: 'transform 0.2s',
                    transform: selectedSection === secao.id ? 'rotate(90deg)' : 'rotate(0deg)',
                  }}
                >
                  ▶
                </div>
              </div>

              {selectedSection === secao.id && (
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
                    Regras Obrigatórias:
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '12px', lineHeight: '1.8' }}>
                    {secao.regras.map((regra, index) => (
                      <li key={index} style={{ marginBottom: '6px' }}>
                        {regra}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Validação de Publicação */}
        <div
          style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: '#1e293b',
            border: '2px solid #3b82f6',
            borderRadius: '8px',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
            ✅ VALIDAÇÃO ANTES DA PUBLICAÇÃO
          </h3>
          <div style={{ display: 'grid', gap: '12px', color: '#cbd5e1', fontSize: '13px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Verifica origem documental de todos os valores</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Valida consistência entre documentos</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Confirma rastreabilidade completa</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Bloqueia valores sem lastro legal</span>
            </div>
          </div>
        </div>

        {/* Frase de Encerramento */}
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
            "No sistema, o contrato manda.
            <br />
            O sistema obedece.
            <br />
            A medição apenas reconhece."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}





