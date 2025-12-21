'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks, getWork } from '../../lib/storage'
import { generateAnaliseIAPDF } from '../../lib/analiseIAPDFGenerator'
import { Work } from '../../lib/types'

interface AnaliseIA {
  id: string
  data: string
  obraId?: string
  obraNome?: string
  imagemUrl: string
  riscosIdentificados: string[]
  possiveisNC: string[]
  normasRelacionadas: string[]
  sugestoes: string[]
  confianca: number
}

const normasDisponiveis = [
  'NR-18 (Construção)',
  'NR-10 (Instalações Elétricas)',
  'NR-06 (EPI)',
  'NR-01 (Gerenciamento de Riscos)',
  'NR-12 (Segurança no Trabalho em Máquinas)',
  'NR-35 (Trabalho em Altura)',
  'Lei 14.133/2021',
]

export default function AnaliseIA() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [obraSelecionada, setObraSelecionada] = useState<string>('')
  const [imagemSelecionada, setImagemSelecionada] = useState<string | null>(null)
  const [analisando, setAnalisando] = useState(false)
  const [analiseResultado, setAnaliseResultado] = useState<AnaliseIA | null>(null)
  const [historicoAnalises, setHistoricoAnalises] = useState<AnaliseIA[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const imageUrl = event.target?.result as string
      setImagemSelecionada(imageUrl)
    }
    reader.readAsDataURL(file)
  }

  const realizarAnalise = async () => {
    if (!imagemSelecionada) {
      alert('⚠️ Selecione uma imagem primeiro.')
      return
    }

    setAnalisando(true)

    // Simulação de análise por IA (em produção, integrar com serviço de IA real)
    setTimeout(() => {
      const resultado: AnaliseIA = {
        id: `analise-${Date.now()}`,
        data: new Date().toISOString(),
        imagemUrl: imagemSelecionada,
        riscosIdentificados: [
          'Possível ausência de EPI em trabalhador',
          'Área sem sinalização adequada',
          'Risco de queda identificado',
        ],
        possiveisNC: [
          'Possível violação da NR-06 (EPI)',
          'Possível violação da NR-18 (Sinalização)',
        ],
        normasRelacionadas: ['NR-06 (EPI)', 'NR-18 (Construção)', 'NR-35 (Trabalho em Altura)'],
        sugestoes: [
          'Verificar uso obrigatório de EPI conforme NR-06',
          'Implementar sinalização de segurança conforme NR-18',
          'Avaliar necessidade de proteção contra quedas (NR-35)',
        ],
        confianca: 75,
      }

      setAnaliseResultado(resultado)
      setHistoricoAnalises((prev) => [resultado, ...prev])
      setAnalisando(false)
    }, 2000)
  }

  const handleGerarPDF = () => {
    if (!analiseResultado) {
      alert('⚠️ Nenhuma análise disponível para gerar PDF.')
      return
    }

    const obra = obraSelecionada ? getWork(obraSelecionada) : null
    generateAnaliseIAPDF({
      analise: analiseResultado,
      obra: obra
        ? {
            nome: obra.nome,
            unidade: obra.unidade,
            local: obra.local,
          }
        : undefined,
    })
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
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
            🤖 Análise IA
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Utilizar IA como ferramenta de apoio à fiscalização, sem substituir o
            responsável técnico.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174 | Normas Regulamentadoras (NRs)
          </p>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#78350f',
              border: '2px solid #f59e0b',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <p style={{ color: '#fcd34d', fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
              ⚠️ AVISO IMPORTANTE
            </p>
            <p style={{ color: '#fcd34d', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              <strong>Análise automatizada de apoio.</strong> A validação é de responsabilidade do Fiscal/Gestor. A
              análise da IA não gera penalidade automática, serve como alerta e apoio técnico.
            </p>
          </div>
        </div>

        {/* Upload e Análise */}
        <div
          style={{
            padding: '24px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>
            Enviar Foto para Análise
          </h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Selecione a Obra (opcional)
              </label>
              <select
                value={obraSelecionada}
                onChange={(e) => setObraSelecionada(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  marginBottom: '16px',
                }}
              >
                <option value="">-- Selecione uma obra (opcional) --</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome} - {obra.unidade}
                  </option>
                ))}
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
                Selecione uma foto da obra
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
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
            {imagemSelecionada && (
              <div>
                <img
                  src={imagemSelecionada}
                  alt="Imagem selecionada"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '400px',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                  }}
                />
              </div>
            )}
            <button
              onClick={realizarAnalise}
              disabled={!imagemSelecionada || analisando}
              style={{
                padding: '12px 24px',
                backgroundColor: analisando || !imagemSelecionada ? '#64748b' : '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: analisando || !imagemSelecionada ? 'not-allowed' : 'pointer',
                opacity: analisando || !imagemSelecionada ? 0.5 : 1,
              }}
            >
              {analisando ? '🔄 Analisando...' : '🔍 Realizar Análise IA'}
            </button>
          </div>
        </div>

        {/* Resultado da Análise */}
        {analiseResultado && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#020617',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#3b82f6' }}>
              Resultado da Análise IA
            </h2>
            <div
              style={{
                padding: '12px',
                backgroundColor: '#78350f',
                border: '1px solid #f59e0b',
                borderRadius: '6px',
                marginBottom: '16px',
              }}
            >
              <p style={{ color: '#fcd34d', fontSize: '12px', margin: 0, fontWeight: 'bold' }}>
                ⚠️ Análise automatizada de apoio. A validação é de responsabilidade do Fiscal/Gestor.
              </p>
            </div>

            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#f59e0b' }}>
                  Riscos Identificados
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  {analiseResultado.riscosIdentificados.map((risco, index) => (
                    <li key={index}>{risco}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#dc2626' }}>
                  Possíveis Não Conformidades
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  {analiseResultado.possiveisNC.map((nc, index) => (
                    <li key={index}>{nc}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#3b82f6' }}>
                  Normas Relacionadas
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {analiseResultado.normasRelacionadas.map((norma, index) => (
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
                      {norma}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#22c55e' }}>
                  Sugestões
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  {analiseResultado.sugestoes.map((sugestao, index) => (
                    <li key={index}>{sugestao}</li>
                  ))}
                </ul>
              </div>

              <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                <strong>Nível de Confiança:</strong> {analiseResultado.confianca}%
              </div>
            </div>

            <button
              onClick={handleGerarPDF}
              style={{
                marginTop: '16px',
                padding: '12px 24px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                justifyContent: 'center',
              }}
            >
              📄 Gerar PDF do Relatório Técnico
            </button>
          </div>
        )}

        {/* Histórico de Análises */}
        {historicoAnalises.length > 0 && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              Histórico de Análises
            </h2>
            <div style={{ display: 'grid', gap: '12px' }}>
              {historicoAnalises.map((analise) => (
                <div
                  key={analise.id}
                  style={{
                    padding: '16px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ width: '150px', height: '100px' }}>
                      <img
                        src={analise.imagemUrl}
                        alt="Análise"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid #334155',
                        }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                        {new Date(analise.data).toLocaleString('pt-BR')} | Confiança: {analise.confianca}%
                      </div>
                      <div style={{ color: '#64748b', fontSize: '12px' }}>
                        <strong>Riscos:</strong> {analise.riscosIdentificados.length} | <strong>Possíveis NCs:</strong>{' '}
                        {analise.possiveisNC.length} | <strong>Normas:</strong> {analise.normasRelacionadas.length}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Frase de Ouro */}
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
            "Quem executa registra.
            <br />
            Quem fiscaliza evidencia.
            <br />
            Quem gere responde."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}


