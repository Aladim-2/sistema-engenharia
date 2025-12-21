'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks } from '../../lib/storage'
import { Work } from '../../lib/types'

interface AcaoFiscal {
  id: string
  dataHora: string
  fiscalNome: string
  fiscalId: string
  tipoAcao: 'rdo' | 'vistoria' | 'checklist' | 'nc' | 'upload' | 'outro'
  obraId: string
  obraNome: string
  descricao: string
  detalhes?: any
}

export default function FiscalizacaoContratos() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [acoesFiscal, setAcoesFiscal] = useState<AcaoFiscal[]>([])
  const [filtroObra, setFiltroObra] = useState<string>('todas')
  const [filtroTipo, setFiltroTipo] = useState<string>('todas')
  const [alertas, setAlertas] = useState<any[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      // Carregar ações do fiscal do localStorage
      const acoesSalvas = localStorage.getItem('acoes-fiscal')
      if (acoesSalvas) {
        setAcoesFiscal(JSON.parse(acoesSalvas))
      }

      // Gerar alertas automáticos
      gerarAlertas(obrasData)
    }
  }, [])

  const gerarAlertas = (obrasData: Work[]) => {
    const alertasGerados: any[] = []
    const hoje = new Date()
    const acoesSalvas = JSON.parse(localStorage.getItem('acoes-fiscal') || '[]') as AcaoFiscal[]

    obrasData.forEach((obra) => {
      // Verificar RDO diário não preenchido
      const rdoHoje = acoesSalvas.find(
        (acao) =>
          acao.obraId === obra.id &&
          acao.tipoAcao === 'rdo' &&
          new Date(acao.dataHora).toDateString() === hoje.toDateString()
      )

      if (!rdoHoje) {
        alertasGerados.push({
          tipo: 'rdo-diario',
          severidade: 'alta',
          mensagem: `RDO diário não registrado na data ${hoje.toLocaleDateString('pt-BR')} – Obra: ${obra.nome}`,
          obraId: obra.id,
          obraNome: obra.nome,
        })
      }

      // Verificar prazos contratuais próximos do vencimento
      // (implementar lógica de verificação de prazos)
    })

    setAlertas(alertasGerados)
  }

  const acoesFiltradas = acoesFiscal.filter((acao) => {
    if (filtroObra !== 'todas' && acao.obraId !== filtroObra) return false
    if (filtroTipo !== 'todas' && acao.tipoAcao !== filtroTipo) return false
    return true
  })

  const tiposAcao = {
    rdo: 'RDO',
    vistoria: 'Vistoria',
    checklist: 'Checklist',
    nc: 'Não Conformidade',
    upload: 'Upload de Documento',
    outro: 'Outro',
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
            🔍 Fiscalização
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Registrar e rastrear todas as ações realizadas pelo Fiscal, de forma automática e
            auditável.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174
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
              📋 REGRA FUNDAMENTAL
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Toda ação realizada pelo Fiscal no sistema é automaticamente registrada nesta aba, contendo data, hora,
              nome do fiscal, tipo de ação e obra vinculada. O Gestor visualiza o histórico completo sem possibilidade
              de exclusão ou edição.
            </p>
          </div>
        </div>

        {/* Alertas Automáticos */}
        {alertas.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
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

        {/* Filtros */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Filtrar por Obra
              </label>
              <select
                value={filtroObra}
                onChange={(e) => setFiltroObra(e.target.value)}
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
                <option value="todas">Todas as Obras</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome}
                  </option>
                ))}
              </select>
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
                <option value="todas">Todos os Tipos</option>
                {Object.entries(tiposAcao).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Histórico de Ações */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Histórico Completo de Ações do Fiscal
          </h2>
          {acoesFiltradas.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>
                Nenhuma ação registrada ainda. As ações do Fiscal serão automaticamente registradas aqui.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {acoesFiltradas.map((acao) => (
                <div
                  key={acao.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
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
                          {tiposAcao[acao.tipoAcao]}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {new Date(acao.dataHora).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '4px', color: '#ffffff' }}>
                        {acao.obraNome}
                      </h3>
                      <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{acao.descricao}</p>
                      <div style={{ color: '#64748b', fontSize: '12px' }}>
                        <strong>Fiscal:</strong> {acao.fiscalNome}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '8px',
                        backgroundColor: '#1e293b',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: '#64748b',
                      }}
                      title="Registro automático - Não editável"
                    >
                      🔒
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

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


