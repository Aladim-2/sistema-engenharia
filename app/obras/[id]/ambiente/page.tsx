'use client'

import LayoutComMenu from '../../../components/LayoutComMenu'
import { useProfile } from '../../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getDocumentsByWork, getWorkFacts, deleteWork, getResponsaveisByWork } from '../../../lib/storage'
import { Work, Responsavel } from '../../../lib/types'
import { useState, useEffect } from 'react'

export default function AmbienteObra() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [activeModule, setActiveModule] = useState<string>('visao-geral')

  // Buscar dados reais do storage
  const obra = getWork(id)
  const documentos = getDocumentsByWork(id)
  const facts = getWorkFacts(id)
  const [responsaveis, setResponsaveis] = useState<Responsavel[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined' && id) {
      const responsaveisObra = getResponsaveisByWork(id)
      setResponsaveis(responsaveisObra)
    }
  }, [id])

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
              href="/obras/consolidadas"
              style={{
                color: '#3b82f6',
                textDecoration: 'none',
                fontSize: '14px',
              }}
            >
              ← Voltar para Obras Consolidadas
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  // Módulos conforme Lei 14.133/2021
  const modules = [
    { id: 'visao-geral', label: 'Visão Geral da Obra', icon: '📊', required: true },
    { id: 'responsaveis', label: 'Responsáveis', icon: '👤', required: true },
    { id: 'diario', label: 'Diário de Obras', icon: '📓', required: true },
    { id: 'timeline', label: 'Linha do Tempo / Cronograma', icon: '📆', required: true },
    { id: 'medicoes', label: 'Medições e Pagamentos', icon: '💰', required: true },
    { id: 'riscos', label: 'Gestão de Riscos', icon: '⚠️', required: true },
    { id: 'nc', label: 'Não Conformidades (NC)', icon: '🚫', required: true },
    { id: 'aditivos', label: 'Aditivos e Reequilíbrios', icon: '➕', required: false },
    { id: 'documentos', label: 'Documentação da Obra', icon: '📂', required: true },
    { id: 'relatorios', label: 'Relatórios e Prestação de Contas', icon: '📑', required: true },
    { id: 'governanca', label: 'Governança & Lei 14.133/2021', icon: '🛡️', required: true },
    { id: 'encerramento', label: 'Encerramento da Obra', icon: '🏁', required: false },
  ]

  const renderModuleContent = () => {
    switch (activeModule) {
      case 'responsaveis':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                👤 Responsáveis da Obra
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Gestão dos responsáveis técnicos e administrativos
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 8º
              </p>
            </div>

            {responsaveis.length === 0 ? (
              <div
                style={{
                  padding: '40px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  border: '1px dashed #334155',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: '#f59e0b', marginBottom: '8px', fontWeight: 'bold' }}>
                  ⚠️ Portaria não anexada. Responsáveis não gerados automaticamente.
                </p>
                <p style={{ color: '#94a3b8', fontSize: '12px' }}>
                  Para criar responsáveis automaticamente, anexe a Portaria de Designação na página de criação da obra.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                {responsaveis.map((responsavel) => (
                  <div
                    key={responsavel.id}
                    style={{
                      padding: '20px',
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div
                        style={{
                          padding: '6px 12px',
                          backgroundColor: responsavel.tipo === 'fiscal' ? '#3b82f6' : '#22c55e',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                        }}
                      >
                        {responsavel.tipo === 'fiscal' ? '👷 Fiscal de Contrato' : '👔 Gestor de Contrato'}
                      </div>
                      {responsavel.nome === 'A definir' && (
                        <span
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#f59e0b',
                            borderRadius: '4px',
                            fontSize: '10px',
                            color: '#ffffff',
                          }}
                        >
                          ⚠️ Dados incompletos
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Nome</div>
                        <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                          {responsavel.nome}
                        </div>
                      </div>
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Cargo/Função</div>
                        <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.cargo}</div>
                      </div>
                      {responsavel.matricula && (
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Matrícula</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.matricula}</div>
                        </div>
                      )}
                      {responsavel.orgao && (
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Órgão</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.orgao}</div>
                        </div>
                      )}
                      {responsavel.secretaria && (
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Secretaria</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.secretaria}</div>
                        </div>
                      )}
                      {responsavel.numeroPortaria && (
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Nº Portaria</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.numeroPortaria}</div>
                        </div>
                      )}
                      {responsavel.dataPortaria && (
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Data Portaria</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>
                            {new Date(responsavel.dataPortaria).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case 'visao-geral':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                📊 Visão Geral da Obra (Dashboard)
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 11, Art. 174 (governança e controle)
              </p>
            </div>

            {/* Status da Obra */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Status da Obra</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Status Atual</div>
                  <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                    {obra.status === 'consolidada' ? 'Consolidada' : obra.status}
                  </div>
                </div>
              </div>
            </div>

            {/* Datas Contratuais */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Datas Contratuais</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                }}
              >
                {facts.contract?.startDate && (
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      border: '1px solid #334155',
                    }}
                  >
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Início Contratual
                    </div>
                    <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                      {typeof facts.contract.startDate === 'string'
                        ? new Date(facts.contract.startDate).toLocaleDateString('pt-BR')
                        : facts.contract.startDate}
                    </div>
                  </div>
                )}
                {facts.contract?.endDate && (
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      border: '1px solid #334155',
                    }}
                  >
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Prazo Final</div>
                    <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                      {typeof facts.contract.endDate === 'string'
                        ? new Date(facts.contract.endDate).toLocaleDateString('pt-BR')
                        : facts.contract.endDate}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Valores */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Valores</h3>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                }}
              >
                {facts.contract?.value && (
                  <div
                    style={{
                      padding: '16px',
                      backgroundColor: '#1e293b',
                      borderRadius: '6px',
                      border: '1px solid #334155',
                    }}
                  >
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                      Valor Contratado
                    </div>
                    <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                      R${' '}
                      {typeof facts.contract.value === 'number'
                        ? facts.contract.value.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : facts.contract.value}
                    </div>
                  </div>
                )}
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Valor Executado
                  </div>
                  <div style={{ color: '#f59e0b', fontSize: '18px', fontWeight: 'bold' }}>R$ 0,00</div>
                </div>
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    border: '1px solid #334155',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    Percentual Físico Executado
                  </div>
                  <div style={{ color: '#3b82f6', fontSize: '18px', fontWeight: 'bold' }}>0%</div>
                </div>
              </div>
            </div>

            {/* Alertas */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Alertas</h3>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#78350f',
                  border: '1px solid #f59e0b',
                  borderRadius: '6px',
                }}
              >
                <p style={{ color: '#fcd34d', fontSize: '14px', margin: 0 }}>
                  ⚠️ Módulo em desenvolvimento. Aqui serão exibidos alertas de: risco ativo, aditivo pendente,
                  medição em atraso, não conformidade aberta.
                </p>
              </div>
            </div>
          </div>
        )

      case 'diario':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                📓 Diário de Obras
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Registro cronológico oficial da execução
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174, §1º
              </p>
            </div>
            <div
              style={{
                padding: '48px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#ffffff', fontSize: '16px', marginBottom: '16px', fontWeight: 'bold' }}>
                Diário de Obra Implementado
              </p>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
                O Diário de Obra possui uma página dedicada com listagem e formulário completo.
              </p>
              <Link
                href={`/obras/${id}/ambiente/diario`}
                style={{
                  display: 'inline-block',
                  padding: '12px 24px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  fontSize: '14px',
                }}
              >
                Acessar Diário de Obra →
              </Link>
            </div>
          </div>
        )

      case 'timeline':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                📆 Linha do Tempo / Cronograma
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Controle de prazos e marcos contratuais
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 6º, inciso XXIII, Art. 92
              </p>
            </div>
            <div style={{ position: 'relative', paddingLeft: '40px' }}>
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
              {[
                {
                  label: 'Cadastro da Obra',
                  date: obra.createdAt ? new Date(obra.createdAt).toLocaleDateString('pt-BR') : '-',
                  status: 'completed',
                },
                {
                  label: 'Consolidação',
                  date: obra.updatedAt ? new Date(obra.updatedAt).toLocaleDateString('pt-BR') : '-',
                  status: 'completed',
                },
                {
                  label: 'Início Contratual',
                  date: facts.contract?.startDate
                    ? typeof facts.contract.startDate === 'string'
                      ? new Date(facts.contract.startDate).toLocaleDateString('pt-BR')
                      : facts.contract.startDate
                    : obra.dataInicioPrevista
                    ? new Date(obra.dataInicioPrevista).toLocaleDateString('pt-BR')
                    : '-',
                  status: 'pending',
                },
                {
                  label: 'Prazo Final',
                  date: facts.contract?.endDate
                    ? typeof facts.contract.endDate === 'string'
                      ? new Date(facts.contract.endDate).toLocaleDateString('pt-BR')
                      : facts.contract.endDate
                    : obra.dataTerminoPrevista
                    ? new Date(obra.dataTerminoPrevista).toLocaleDateString('pt-BR')
                    : '-',
                  status: 'pending',
                },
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
            <div
              style={{
                marginTop: '24px',
                padding: '16px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px', textAlign: 'center' }}>
                Módulo em desenvolvimento. Aqui será exibido: cronograma físico-financeiro, marcos da obra,
                comparativo planejado × executado, impactos no prazo, integração com aditivos.
              </p>
            </div>
          </div>
        )

      case 'medicoes':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                💰 Medições e Pagamentos
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Controle da execução financeira
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 141, Art. 145, Art. 149
              </p>
              <Link
                href={`/obras/${id}/ambiente/medicoes`}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  display: 'inline-block',
                }}
              >
                ➡️ Acessar Medições e Pagamentos
              </Link>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  marginBottom: '16px',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Tipo de Medição (Fonte Única)
                </div>
                <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>
                  {obra.tipoMedicao === 'unica' ? 'Medição Única (100%)' : 'Medição Parcial / Faseada'}
                </div>
              </div>
              {facts.contract && (
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: '#1e293b',
                    borderRadius: '6px',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Informações do Contrato (Fonte Única)
                  </div>
                  {facts.contract.number && (
                    <div style={{ color: '#ffffff', fontSize: '14px', marginBottom: '4px' }}>
                      Contrato Nº {facts.contract.number}
                    </div>
                  )}
                  {facts.contract.value && (
                    <div style={{ color: '#22c55e', fontSize: '16px', fontWeight: 'bold' }}>
                      Valor: R${' '}
                      {typeof facts.contract.value === 'number'
                        ? facts.contract.value.toLocaleString('pt-BR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : facts.contract.value}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px' }}>
                Módulo em desenvolvimento. Aqui serão registradas: medições por período, percentual físico, valor
                medido, valor pago, histórico de pagamentos, documentos de suporte.
              </p>
            </div>
          </div>
        )

      case 'riscos':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                ⚠️ Gestão de Riscos
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Monitorar riscos previstos e novos riscos
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 11, Art. 169
              </p>
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px' }}>
                Módulo em desenvolvimento. Aqui será gerenciado: mapa de riscos (importado do planejamento),
                classificação (técnico, financeiro, operacional, jurídico), status (ativo, mitigado, encerrado),
                responsável pelo risco, plano de mitigação.
              </p>
            </div>
          </div>
        )

      case 'nc':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                🚫 Não Conformidades (NC)
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Controle de falhas e desvios
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174
              </p>
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px' }}>
                Módulo em desenvolvimento. Aqui serão registradas: NC por origem (vistoria, diário, medição),
                gravidade, prazo de correção, responsável, evidências, status (aberta, em correção, encerrada).
              </p>
            </div>
          </div>
        )

      case 'aditivos':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                ➕ Aditivos e Reequilíbrios
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Controle formal de alterações contratuais
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 124, Art. 125, Art. 134
                <br />
                <em style={{ fontSize: '11px', color: '#64748b' }}>Obrigatório quando houver aditivos</em>
              </p>
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px solid #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '16px' }}>
                Acesse o módulo completo de Aditivos para gerenciar alterações contratuais.
              </p>
              <Link
                href={`/obras/${id}/ambiente/aditivos`}
                style={{
                  display: 'inline-block',
                  padding: '12px 24px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}
              >
                ➕ Acessar Aditivos
              </Link>
            </div>
          </div>
        )

      case 'documentos':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                📂 Documentação da Obra (Repositório Vivo)
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Centralizar TODA a documentação
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 12, Art. 174
                <br />
                <em style={{ fontSize: '11px', color: '#22c55e' }}>
                  🔁 Regra do sistema: Qualquer informação desses documentos pode ser reutilizada
                  automaticamente em qualquer módulo.
                </em>
              </p>
            </div>
            {documentos.length === 0 ? (
              <div
                style={{
                  padding: '24px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  border: '1px dashed #334155',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: '#94a3b8', fontSize: '14px' }}>Nenhum documento anexado.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {documentos.map((doc) => (
                  <div
                    key={doc.id}
                    style={{
                      padding: '16px',
                      backgroundColor: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                        {doc.fileName}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                        {doc.numero && `Nº ${doc.numero} • `}
                        Versão: {doc.version} • Status:{' '}
                        {doc.status === 'validado'
                          ? '✓ Validado'
                          : doc.status === 'rejeitado'
                          ? '✗ Rejeitado'
                          : '⏳ Enviado'}
                      </div>
                    </div>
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
                ))}
              </div>
            )}
          </div>
        )

      case 'relatorios':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                📑 Relatórios e Prestação de Contas
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Transparência e controle externo
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 11, Art. 174, Art. 176
              </p>
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px' }}>
                Módulo em desenvolvimento. Aqui serão gerados: relatório gerencial, relatório técnico, relatório
                de fiscalização, exportação PDF, auditoria/controle interno.
              </p>
            </div>
          </div>
        )

      case 'governanca':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                🛡️ Governança & Lei 14.133/2021
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Garantir conformidade legal, transparência e integridade
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 8º, Art. 11, Art. 117, Art. 141, Art. 174
              </p>
            </div>

            <div style={{ display: 'grid', gap: '16px', marginBottom: '24px' }}>
              <a
                href="/governanca/catalogo"
                style={{
                  padding: '20px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: '#ffffff',
                  display: 'block',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e3a8a'
                  e.currentTarget.style.borderColor = '#3b82f6'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e293b'
                  e.currentTarget.style.borderColor = '#334155'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '24px' }}>📋</span>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Catálogo de Padronização</h3>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
                  Modelos únicos oficiais para documentos, planilhas e relatórios
                </p>
              </a>

              <a
                href="/governanca/transparencia"
                style={{
                  padding: '20px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: '#ffffff',
                  display: 'block',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e3a8a'
                  e.currentTarget.style.borderColor = '#3b82f6'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e293b'
                  e.currentTarget.style.borderColor = '#334155'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '24px' }}>👁️</span>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Transparência (PNCP)</h3>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
                  Dados auditáveis e publicáveis com rastreabilidade completa
                </p>
              </a>

              <a
                href="/governanca/integridade"
                style={{
                  padding: '20px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  textDecoration: 'none',
                  color: '#ffffff',
                  display: 'block',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e3a8a'
                  e.currentTarget.style.borderColor = '#3b82f6'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#1e293b'
                  e.currentTarget.style.borderColor = '#334155'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '24px' }}>🛡️</span>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Integridade & Compliance</h3>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
                  Conformidade legal, prevenção de erro sistêmico e segurança jurídica
                </p>
              </a>
            </div>

            <div
              style={{
                padding: '20px',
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
          </div>
        )

      case 'encerramento':
        return (
          <div>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
                🏁 Encerramento da Obra
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
                <strong>Finalidade:</strong> Formalizar o término da execução
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 140, Art. 141
                <br />
                <em style={{ fontSize: '11px', color: '#64748b' }}>Obrigatório ao final</em>
              </p>
            </div>
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                borderRadius: '6px',
                border: '1px dashed #334155',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '12px' }}>
                Módulo em desenvolvimento. Aqui serão registrados: termo de recebimento provisório, termo de
                recebimento definitivo, relatório final, lições aprendidas, arquivamento.
              </p>
            </div>
          </div>
        )

      default:
        return <div>Módulo não encontrado</div>
    }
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
              ← Voltar para Obras Consolidadas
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
          <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>{obra.nome}</h1>
          <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
            {obra.unidade} - {obra.local}
          </p>
          <div
            style={{
              padding: '6px 12px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '11px',
              color: '#cbd5e1',
              display: 'inline-block',
            }}
          >
            <strong>Lei 14.133/2021</strong> - Ambiente de Gestão e Fiscalização
          </div>
        </div>

        {/* Módulos */}
        <div style={{ display: 'flex', gap: '24px' }}>
          {/* Sidebar de Módulos */}
          <div
            style={{
              width: '280px',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '16px',
              height: 'fit-content',
              maxHeight: 'calc(100vh - 200px)',
              overflowY: 'auto',
            }}
          >
            <h3
              style={{
                fontSize: '14px',
                fontWeight: 'bold',
                marginBottom: '16px',
                color: '#94a3b8',
                textTransform: 'uppercase',
              }}
            >
              Menu da Obra
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {modules.map((module) => (
                <button
                  key={module.id}
                  onClick={() => setActiveModule(module.id)}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: activeModule === module.id ? '#1e3a8a' : 'transparent',
                    border: activeModule === module.id ? '1px solid #3b82f6' : '1px solid #334155',
                    borderRadius: '6px',
                    color: activeModule === module.id ? '#ffffff' : '#cbd5e1',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.2s',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => {
                    if (activeModule !== module.id) {
                      e.currentTarget.style.backgroundColor = '#1e293b'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeModule !== module.id) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{module.icon}</span>
                  <span style={{ flex: 1 }}>{module.label}</span>
                  {module.required && (
                    <span
                      style={{
                        fontSize: '10px',
                        color: '#f59e0b',
                        fontWeight: 'bold',
                      }}
                      title="Obrigatório"
                    >
                      *
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Conteúdo do Módulo Ativo */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
              minHeight: '500px',
            }}
          >
            {renderModuleContent()}
          </div>
        </div>
      </main>
    </LayoutComMenu>
  )
}
