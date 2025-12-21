'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks, getWork, getWorkFacts } from '../../lib/storage'
import { Work } from '../../lib/types'

interface NotaFiscal {
  id: string
  numero: string
  serie: string
  dataEmissao: string
  dataVencimento: string
  valor: number
  obraId: string
  obraNome: string
  codigoObra?: string
  artExecucao?: string
  materiaisDedutivel?: string
  medicaoId?: string
  status: 'pendente' | 'enviada' | 'validada' | 'rejeitada' | 'bloqueada'
  deducoes: number
  valorLiquido: number
  motivoBloqueio?: string
}

interface Recom {
  obraId: string
  obraNome: string
  codigoObra?: string
  valorContratado: number
  valorMedido: number
  valorPago: number
  notasFiscais: NotaFiscal[]
  saldoMateriais: number
  deducoesTotal: number
  status: 'em-dia' | 'pendente' | 'atrasado' | 'bloqueado'
}

type TabType = 'painel' | 'fluxo' | 'conceitos' | 'responsabilidades'

export default function RanfsRecom() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [notasFiscais, setNotasFiscais] = useState<NotaFiscal[]>([])
  const [recoms, setRecoms] = useState<Recom[]>([])
  const [contratoSelecionado, setContratoSelecionado] = useState<string>('')
  const [tabAtiva, setTabAtiva] = useState<TabType>('painel')
  const [alertas, setAlertas] = useState<any[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      // Carregar notas fiscais do localStorage
      const nfsSalvas = localStorage.getItem('notas-fiscais')
      if (nfsSalvas) {
        setNotasFiscais(JSON.parse(nfsSalvas))
      }

      // Carregar ReCOMs do localStorage
      const recomsSalvos = localStorage.getItem('recoms')
      if (recomsSalvos) {
        setRecoms(JSON.parse(recomsSalvos))
      }

      // Gerar alertas
      gerarAlertas(obrasData)
    }
  }, [])

  const gerarAlertas = (obrasData: Work[]) => {
    const alertasGerados: any[] = []
    const hoje = new Date()

    notasFiscais.forEach((nf) => {
      // NF pendente
      if (nf.status === 'pendente') {
        alertasGerados.push({
          tipo: 'nf-pendente',
          severidade: 'alta',
          mensagem: `Nota Fiscal ${nf.numero} pendente para obra ${nf.obraNome}`,
          obraId: nf.obraId,
        })
      }

      // Dedução incompatível
      if (nf.deducoes > nf.valor * 0.3) {
        alertasGerados.push({
          tipo: 'deducao-incompativel',
          severidade: 'alta',
          mensagem: `Dedução incompatível na NF ${nf.numero} - ${nf.obraNome}. Valor: ${nf.deducoes.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
          obraId: nf.obraId,
        })
      }

      // Nota sem medição correspondente
      if (!nf.medicaoId) {
        alertasGerados.push({
          tipo: 'nf-sem-medicao',
          severidade: 'media',
          mensagem: `NF ${nf.numero} sem medição correspondente - ${nf.obraNome}`,
          obraId: nf.obraId,
        })
      }
    })

    setAlertas(alertasGerados)
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const recomSelecionado = contratoSelecionado
    ? recoms.find((r) => r.obraId === contratoSelecionado)
    : null

  const handleAcessarRecom = () => {
    // Redirecionar para portal ReCOM (URL deve ser configurada)
    window.open('https://recom.prefeitura.gov.br', '_blank')
  }

  const handleAcessarWebISS = () => {
    // Redirecionar para portal WebISS (URL deve ser configurada)
    window.open('https://webiss.prefeitura.gov.br', '_blank')
  }

  return (
    <LayoutComMenu>
      <main
        style={{
          flex: 1,
          padding: '32px',
          backgroundColor: '#000000',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '28px' }}>🏛️</span>
                RANFS & ReCOM
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                POP - Cadastro e Controle de Obras e Deduções (Decreto 14.521/2021)
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleAcessarWebISS}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                🔗 Portal WebISS
              </button>
              <button
                onClick={handleAcessarRecom}
                style={{
                  padding: '10px 20px',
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
                }}
              >
                🏛️ Acessar ReCOM
              </button>
            </div>
          </div>

          {/* Tabs de Navegação */}
          <div style={{ display: 'flex', gap: '0', borderBottom: '2px solid #334155' }}>
            <button
              onClick={() => setTabAtiva('painel')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                color: tabAtiva === 'painel' ? '#3b82f6' : '#94a3b8',
                border: 'none',
                borderBottom: tabAtiva === 'painel' ? '3px solid #3b82f6' : '3px solid transparent',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              ⚙️ PAINEL INTELIGENTE
            </button>
            <button
              onClick={() => setTabAtiva('fluxo')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                color: tabAtiva === 'fluxo' ? '#3b82f6' : '#94a3b8',
                border: 'none',
                borderBottom: tabAtiva === 'fluxo' ? '3px solid #3b82f6' : '3px solid transparent',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              📋 FLUXO OPERACIONAL (POP)
            </button>
            <button
              onClick={() => setTabAtiva('conceitos')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                color: tabAtiva === 'conceitos' ? '#3b82f6' : '#94a3b8',
                border: 'none',
                borderBottom: tabAtiva === 'conceitos' ? '3px solid #3b82f6' : '3px solid transparent',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              ℹ️ CONCEITOS & ACESSO
            </button>
            <button
              onClick={() => setTabAtiva('responsabilidades')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                color: tabAtiva === 'responsabilidades' ? '#3b82f6' : '#94a3b8',
                border: 'none',
                borderBottom: tabAtiva === 'responsabilidades' ? '3px solid #3b82f6' : '3px solid transparent',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              📄 RESPONSABILIDADES
            </button>
          </div>
        </div>

        {/* Conteúdo das Tabs */}
        {tabAtiva === 'painel' && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#22c55e' }}>💰</span>
                  Status do ReCOM da Obra
                </h2>
                <p style={{ color: '#94a3b8', fontSize: '13px' }}>
                  Selecione o contrato para visualizar saldos de materiais e status de notas.
                </p>
              </div>
              <select
                value={contratoSelecionado}
                onChange={(e) => setContratoSelecionado(e.target.value)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  minWidth: '250px',
                }}
              >
                <option value="">-- Selecione o Contrato --</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome} - {obra.unidade}
                  </option>
                ))}
              </select>
            </div>

            {!contratoSelecionado ? (
              <div
                style={{
                  padding: '80px',
                  backgroundColor: '#020617',
                  border: '2px dashed #334155',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <p style={{ color: '#64748b', fontSize: '14px' }}>
                  Selecione um contrato acima para visualizar o diagnóstico do ReCOM.
                </p>
              </div>
            ) : recomSelecionado ? (
              <div style={{ display: 'grid', gap: '20px' }}>
                {/* Diagnóstico do ReCOM */}
                <div
                  style={{
                    padding: '24px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                >
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
                    Diagnóstico do ReCOM
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Contratado</div>
                      <div style={{ color: '#3b82f6', fontSize: '18px', fontWeight: 'bold' }}>
                        {formatCurrency(recomSelecionado.valorContratado)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Medido</div>
                      <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                        {formatCurrency(recomSelecionado.valorMedido)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Pago</div>
                      <div style={{ color: '#f59e0b', fontSize: '18px', fontWeight: 'bold' }}>
                        {formatCurrency(recomSelecionado.valorPago)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Saldo de Materiais</div>
                      <div style={{ color: '#64748b', fontSize: '16px', fontWeight: 'bold' }}>
                        {formatCurrency(recomSelecionado.saldoMateriais)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Deduções Total</div>
                      <div style={{ color: '#dc2626', fontSize: '16px', fontWeight: 'bold' }}>
                        {formatCurrency(recomSelecionado.deducoesTotal)}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Status</div>
                      <div
                        style={{
                          padding: '6px 12px',
                          backgroundColor:
                            recomSelecionado.status === 'em-dia'
                              ? '#22c55e'
                              : recomSelecionado.status === 'pendente'
                              ? '#f59e0b'
                              : recomSelecionado.status === 'bloqueado'
                              ? '#dc2626'
                              : '#64748b',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          display: 'inline-block',
                        }}
                      >
                        {recomSelecionado.status === 'em-dia'
                          ? 'Em Dia'
                          : recomSelecionado.status === 'pendente'
                          ? 'Pendente'
                          : recomSelecionado.status === 'bloqueado'
                          ? 'Bloqueado'
                          : 'Atrasado'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Notas Fiscais */}
                {recomSelecionado.notasFiscais.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
                      Notas Fiscais Vinculadas
                    </h3>
                    <div style={{ display: 'grid', gap: '12px' }}>
                      {recomSelecionado.notasFiscais.map((nf) => (
                        <div
                          key={nf.id}
                          style={{
                            padding: '16px',
                            backgroundColor: '#020617',
                            border: `2px solid ${
                              nf.status === 'validada'
                                ? '#22c55e'
                                : nf.status === 'bloqueada'
                                ? '#dc2626'
                                : nf.status === 'pendente'
                                ? '#f59e0b'
                                : '#334155'
                            }`,
                            borderRadius: '8px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                <span
                                  style={{
                                    padding: '6px 12px',
                                    backgroundColor:
                                      nf.status === 'validada'
                                        ? '#22c55e'
                                        : nf.status === 'bloqueada'
                                        ? '#dc2626'
                                        : '#f59e0b',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    color: '#ffffff',
                                  }}
                                >
                                  {nf.status === 'validada'
                                    ? '✓ Validada'
                                    : nf.status === 'bloqueada'
                                    ? '✗ Bloqueada'
                                    : '⏳ Pendente'}
                                </span>
                                <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                                  NF {nf.numero} - Série {nf.serie}
                                </span>
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                                <div>
                                  <strong>Valor:</strong> {formatCurrency(nf.valor)}
                                </div>
                                <div>
                                  <strong>Deduções:</strong> {formatCurrency(nf.deducoes)}
                                </div>
                                <div>
                                  <strong>Valor Líquido:</strong> {formatCurrency(nf.valorLiquido)}
                                </div>
                                {nf.codigoObra && (
                                  <div>
                                    <strong>Código Obra:</strong> {nf.codigoObra}
                                  </div>
                                )}
                              </div>
                              {nf.motivoBloqueio && (
                                <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#7f1d1d', borderRadius: '4px' }}>
                                  <p style={{ color: '#fca5a5', fontSize: '11px', margin: 0 }}>
                                    <strong>Motivo do Bloqueio:</strong> {nf.motivoBloqueio}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  padding: '80px',
                  backgroundColor: '#020617',
                  border: '2px dashed #334155',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <p style={{ color: '#64748b', fontSize: '14px' }}>
                  ReCOM não cadastrado para este contrato. Acesse o portal ReCOM para realizar o cadastro.
                </p>
              </div>
            )}
          </div>
        )}

        {tabAtiva === 'fluxo' && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
              Emissão de Documentos com Dedução
            </h2>
            <div
              style={{
                padding: '16px',
                backgroundColor: '#78350f',
                border: '2px solid #f59e0b',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <p style={{ color: '#fcd34d', fontSize: '13px', margin: 0, lineHeight: '1.6' }}>
                Passo a passo obrigatório para emissão de NFS-e (Local) ou RANFS (Fora) com abatimento de materiais,
                conforme Decreto 14.521/2021.
              </p>
            </div>

            {/* Passo 1 */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                1. Emissão da Nota / RANFS
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '12px' }}>
                Ao preencher a nota, o prestador <strong>DEVE</strong> informar:
              </p>
              <ul style={{ margin: 0, paddingLeft: '24px', color: '#cbd5e1', fontSize: '14px', lineHeight: '1.8' }}>
                <li>
                  <strong>Código da Obra:</strong> (Obtido no cadastro ReCOM)
                </li>
                <li>
                  <strong>ART de Execução:</strong> (Válida e vinculada)
                </li>
                <li>
                  <strong>Materiais Dedutíveis:</strong> Preencher no campo "Detalhamento Específico".
                </li>
              </ul>
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px',
                  backgroundColor: '#1e3a8a',
                  border: '1px solid #3b82f6',
                  borderRadius: '6px',
                }}
              >
                <p style={{ color: '#93c5fd', fontSize: '12px', margin: 0 }}>
                  <strong>Dica:</strong> Se o campo "Código da Obra" não aparecer, o cadastro no ReCOM não foi
                  homologado.
                </p>
              </div>
            </div>

            {/* Passo 2 */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                2. Verificação Automática de Saldo
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '12px' }}>
                O sistema da prefeitura realiza a validação instantânea:
              </p>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e3a8a',
                    border: '2px solid #22c55e',
                    borderRadius: '8px',
                  }}
                >
                  <p style={{ color: '#93c5fd', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                    ✅ CENÁRIO POSITIVO
                  </p>
                  <p style={{ color: '#cbd5e1', fontSize: '13px', margin: 0 }}>
                    Se houver saldo e ART válida – Nota é autorizada e o valor abatido do saldo.
                  </p>
                </div>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#7f1d1d',
                    border: '2px solid #dc2626',
                    borderRadius: '8px',
                  }}
                >
                  <p style={{ color: '#fca5a5', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                    🚫 BLOQUEIO
                  </p>
                  <p style={{ color: '#fca5a5', fontSize: '13px', margin: 0 }}>
                    Se o saldo for insuficiente ou obra incompleta – Sistema impede a emissão.
                  </p>
                </div>
              </div>
            </div>

            {/* Passo 3 */}
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                3. Consolidação & Fiscalização
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '14px', lineHeight: '1.8' }}>
                Após a emissão, o valor deduzido reduz o saldo no ReCOM. O Fiscal Técnico deve conferir se os materiais
                citados na nota foram realmente aplicados na etapa medida.
              </p>
            </div>
          </div>
        )}

        {tabAtiva === 'conceitos' && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {/* O que é o RANFS */}
              <div
                style={{
                  padding: '24px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
                  O que é o RANFS?
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '16px', lineHeight: '1.6' }}>
                  RANFS (Registro Auxiliar de Nota Fiscal de Serviços) é um documento obrigatório para prestadores de
                  serviços sediados <strong>FORA</strong> do município.
                </p>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Evita a bitributação do ISS.</li>
                  <li>Permite o abatimento de materiais na base de cálculo.</li>
                  <li>Deve ser emitido no portal da prefeitura antes do pagamento.</li>
                </ul>
              </div>

              {/* O que é o ReCOM */}
              <div
                style={{
                  padding: '24px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
                  O que é o ReCOM?
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '16px', lineHeight: '1.6' }}>
                  ReCOM (Registro de Controle de Obras e Materiais) é o sistema oficial para controle tributário de
                  obras. Ele centraliza:
                </p>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Cadastro de Obra e Responsáveis (ART).</li>
                  <li>Registro de Notas fiscais de compra de material.</li>
                  <li>Controle de saldo dedutível de ISS.</li>
                  <li>Vincula com o Habite-se.</li>
                </ul>
                <div
                  style={{
                    marginTop: '16px',
                    padding: '12px',
                    backgroundColor: '#78350f',
                    border: '1px solid #f59e0b',
                    borderRadius: '6px',
                  }}
                >
                  <p style={{ color: '#fcd34d', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
                    <strong>Importante:</strong> O IGEC integra informações para gestão, mas o cadastro oficial é no
                    sistema ReCOM da Prefeitura.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {tabAtiva === 'responsabilidades' && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '24px' }}>Responsabilidades</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
              {/* Contratada */}
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>👷</div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
                  Contratada
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Inserir NFS-e/RANFS com código da obra.</li>
                  <li>Informar ART válida.</li>
                  <li>Descrever materiais dedutíveis corretamente.</li>
                </ul>
              </div>

              {/* Fiscal Técnico */}
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>✅</div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#22c55e' }}>
                  Fiscal Técnico
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Validar aplicação dos materiais na obra.</li>
                  <li>Verificar coerência Nota x Execução.</li>
                  <li>Apontar divergências no IGDC.</li>
                </ul>
              </div>

              {/* Setor Tributos */}
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🏛️</div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#a855f7' }}>
                  Setor Tributos
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Validar deduções conf. Decreto.</li>
                  <li>Bloquear notas irregulares.</li>
                  <li>Auditar saldo no ReCOM.</li>
                </ul>
              </div>

              {/* Gestor Contrato */}
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '12px' }}>💰</div>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#f59e0b' }}>
                  Gestor Contrato
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                  <li>Conferir alinhamento com medição.</li>
                  <li>Garantir regularidade fiscal para pgto.</li>
                  <li>Evitar glosa indevida.</li>
                </ul>
              </div>
            </div>

            {/* Normas Aplicáveis */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            >
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📚 Normas Aplicáveis
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#0f172a', borderRadius: '6px' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                    Decreto Municipal 14.521/2021 - Regras de Abatimento
                  </span>
                  <a
                    href="#"
                    style={{ color: '#3b82f6', fontSize: '14px', textDecoration: 'none' }}
                    onClick={(e) => {
                      e.preventDefault()
                      alert('Link para Decreto 14.521/2021')
                    }}
                  >
                    🔗
                  </a>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#0f172a', borderRadius: '6px' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                    Lei 14.133/2021 (Arts. 18 e 42) - Documentação
                  </span>
                  <a
                    href="#"
                    style={{ color: '#3b82f6', fontSize: '14px', textDecoration: 'none' }}
                    onClick={(e) => {
                      e.preventDefault()
                      alert('Link para Lei 14.133/2021')
                    }}
                  >
                    🔗
                  </a>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#0f172a', borderRadius: '6px' }}>
                  <span style={{ color: '#cbd5e1', fontSize: '14px' }}>
                    Código Tributário Municipal - ISSQN
                  </span>
                  <a
                    href="#"
                    style={{ color: '#3b82f6', fontSize: '14px', textDecoration: 'none' }}
                    onClick={(e) => {
                      e.preventDefault()
                      alert('Link para Código Tributário Municipal')
                    }}
                  >
                    🔗
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alertas Automáticos */}
        {alertas.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#f59e0b' }}>
              ⚠️ Alertas Automáticos
            </h2>
            <div style={{ display: 'grid', gap: '12px' }}>
              {alertas.map((alerta, index) => (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    backgroundColor: alerta.severidade === 'alta' ? '#7f1d1d' : '#78350f',
                    border: `2px solid ${alerta.severidade === 'alta' ? '#dc2626' : '#f59e0b'}`,
                    borderRadius: '8px',
                  }}
                >
                  <p style={{ color: alerta.severidade === 'alta' ? '#fca5a5' : '#fcd34d', fontSize: '13px', margin: 0 }}>
                    {alerta.mensagem}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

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
