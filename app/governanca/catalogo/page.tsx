'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useState } from 'react'

export default function CatalogoPadronizacao() {
  const [selectedModel, setSelectedModel] = useState<string | null>(null)

  const modelos = [
    {
      id: 'planilha-orcamento',
      nome: 'Planilha de Orçamento (Excel)',
      descricao: 'Modelo único oficial para planilhas de orçamento contratual',
      formato: 'XLSX',
      versao: '1.0',
      baseLegal: 'Lei 14.133/2021 - Art. 8º, Art. 117',
      obrigatorio: true,
      regras: [
        'Excel deve ser espelho fiel do PDF',
        'Não permite múltiplos formatos',
        'Valores devem vir exclusivamente do instrumento contratual',
        'BDI deve estar definido no cabeçalho',
        'Itens devem conter: Código, Descrição, Unidade, Quantidade, Valor Unitário, Total',
      ],
    },
    {
      id: 'pdf-orcamento',
      nome: 'PDF de Orçamento',
      descricao: 'Modelo único oficial para documentos PDF de orçamento',
      formato: 'PDF',
      versao: '1.0',
      baseLegal: 'Lei 14.133/2021 - Art. 8º, Art. 117',
      obrigatorio: true,
      regras: [
        'PDF deve ser espelho fiel do contrato',
        'Não permite alterações automáticas',
        'Valores devem ser idênticos ao Excel',
        'Cabeçalho deve conter: Valor Contratado, BDI, Total',
      ],
    },
    {
      id: 'boletim-medicao',
      nome: 'Boletim de Medição',
      descricao: 'Modelo único oficial para boletins de medição',
      formato: 'PDF',
      versao: '1.0',
      baseLegal: 'Lei 14.133/2021 - Art. 141, Art. 145',
      obrigatorio: true,
      regras: [
        'Deve reproduzir fielmente a planilha importada',
        'Apenas aplica quantitativos executados',
        'Não recalcula valores contratuais',
        'Não reaplica BDI',
        'Valor medido = Quantidade executada × Preço unitário contratual',
      ],
    },
    {
      id: 'rdo',
      nome: 'RDO (Registro de Detalhamento de Obra)',
      descricao: 'Modelo único oficial para RDO analítico',
      formato: 'PDF',
      versao: '1.0',
      baseLegal: 'Lei 14.133/2021 - Art. 117',
      obrigatorio: true,
      regras: [
        'Apenas descritivo e quantitativo',
        'Não altera valores contratuais',
        'Registra execução física',
        'Vinculado ao boletim de medição',
      ],
    },
    {
      id: 'planilha-pagamento',
      nome: 'Planilha de Pagamento',
      descricao: 'Modelo único oficial para planilhas de pagamento',
      formato: 'XLSX',
      versao: '1.0',
      baseLegal: 'Lei 14.133/2021 - Art. 141, Art. 145, Art. 149',
      obrigatorio: true,
      regras: [
        'Espelho fiel do boletim de medição',
        'Sem novos cálculos',
        'Sem valores derivados',
        'Vinculado ao contrato',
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
            📋 Catálogo de Padronização
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Garantir que todos os documentos, planilhas e relatórios sigam modelos únicos e
            oficiais, conforme a Lei 14.133/2021.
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
              🛡️ REGRA FUNDAMENTAL
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              <strong>Excel = PDF = Contrato</strong>
              <br />
              Qualquer arquivo gerado pelo sistema deve seguir exatamente o modelo padronizado.
              <br />
              O sistema bloqueia automaticamente a geração de planilha ou PDF fora do padrão.
            </p>
          </div>
        </div>

        {/* Lista de Modelos */}
        <div style={{ display: 'grid', gap: '16px' }}>
          {modelos.map((modelo) => (
            <div
              key={modelo.id}
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: selectedModel === modelo.id ? '2px solid #3b82f6' : '1px solid #334155',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onClick={() => setSelectedModel(selectedModel === modelo.id ? null : modelo.id)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff' }}>{modelo.nome}</h3>
                    {modelo.obrigatorio && (
                      <span
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#dc2626',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                        }}
                      >
                        OBRIGATÓRIO
                      </span>
                    )}
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{modelo.descricao}</p>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                    <span>
                      <strong>Formato:</strong> {modelo.formato}
                    </span>
                    <span>
                      <strong>Versão:</strong> {modelo.versao}
                    </span>
                    <span>
                      <strong>Base Legal:</strong> {modelo.baseLegal}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: '20px',
                    color: selectedModel === modelo.id ? '#3b82f6' : '#64748b',
                    transition: 'transform 0.2s',
                    transform: selectedModel === modelo.id ? 'rotate(90deg)' : 'rotate(0deg)',
                  }}
                >
                  ▶
                </div>
              </div>

              {selectedModel === modelo.id && (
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
                    {modelo.regras.map((regra, index) => (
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

        {/* Bloqueios do Sistema */}
        <div
          style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: '#7f1d1d',
            border: '2px solid #dc2626',
            borderRadius: '8px',
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#fca5a5' }}>
            🚫 BLOQUEIOS AUTOMÁTICOS DO SISTEMA
          </h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: '#fca5a5', fontSize: '13px', lineHeight: '1.8' }}>
            <li>Bloqueia geração de planilha ou PDF fora do padrão</li>
            <li>Bloqueia cálculo automático não previsto no modelo</li>
            <li>Bloqueia exportação de Excel recalculado</li>
            <li>Bloqueia geração de PDF com valores não contratuais</li>
            <li>Bloqueia pagamento sem contrato definido</li>
            <li>Bloqueia medição sem planilha importada</li>
          </ul>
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





