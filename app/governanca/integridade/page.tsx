'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useState } from 'react'

export default function IntegridadeCompliance() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null)

  const secoes = [
    {
      id: 'proibicoes',
      titulo: 'Proibições Absolutas do Sistema',
      descricao: 'O sistema NÃO pode realizar estas operações',
      regras: [
        'Recalcular valor contratual',
        'Reaplicar BDI',
        'Criar valor médio',
        'Criar valor base',
        'Gerar total global a partir da medição',
        'Calcular média de valores',
        'Criar base de cálculo automática',
      ],
    },
    {
      id: 'obrigacoes',
      titulo: 'Obrigações do Sistema',
      descricao: 'O sistema DEVE realizar estas operações',
      regras: [
        'Bloquear qualquer tentativa de cálculo fora do contrato',
        'Exibir erro crítico de inconformidade legal',
        'Registrar log de bloqueio',
        'Validar origem documental de todos os valores',
        'Garantir rastreabilidade completa',
      ],
    },
    {
      id: 'regra-ouro',
      titulo: 'Regra de Ouro',
      descricao: 'Princípio fundamental da medição',
      regras: [
        'A medição reconhece execução',
        'A medição não cria valor',
        'Valor medido = Quantidade executada × Preço unitário contratual',
        'Nenhum outro cálculo é permitido',
      ],
    },
    {
      id: 'bloqueios',
      titulo: 'Bloqueios Automáticos',
      descricao: 'O sistema bloqueia automaticamente estas situações',
      regras: [
        'Pagamento sem contrato definido',
        'Medição sem planilha importada',
        'Exportação de Excel recalculado',
        'Geração de PDF com valores não contratuais',
        'Tentativa de recalcular BDI',
        'Tentativa de gerar valor global a partir da medição',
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
            🛡️ Integridade & Compliance
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Assegurar conformidade legal, prevenção de erro sistêmico e segurança jurídica.
          </p>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#7f1d1d',
              border: '2px solid #dc2626',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <p style={{ color: '#fca5a5', fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
              ⚠️ REGRA DE OURO
            </p>
            <p style={{ color: '#fca5a5', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              <strong>A medição reconhece execução. A medição não cria valor.</strong>
              <br />
              Qualquer tentativa de cálculo automático fora das regras legais resulta em bloqueio do pagamento e erro
              crítico de inconformidade legal.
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
                    {secao.id === 'proibicoes' ? 'Proibições:' : secao.id === 'obrigacoes' ? 'Obrigações:' : 'Regras:'}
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

        {/* Objetivo Final */}
        <div
          style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: '#1e293b',
            border: '2px solid #22c55e',
            borderRadius: '8px',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#22c55e' }}>
            ✅ OBJETIVO FINAL
          </h3>
          <div style={{ display: 'grid', gap: '12px', color: '#cbd5e1', fontSize: '13px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>100% aderente à Lei 14.133/2021</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Auditável por controle interno, TCE e CGU</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Elimina risco de responsabilização</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Não permite erro sistêmico</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
              <span>Não gera valores sem lastro legal</span>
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





