'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import {
  getAllWorks,
  getAllNaoConformidades,
  saveNaoConformidade,
  getNextNCRegistroNumber,
  getAllNormasRegulamentadoras,
  getNormasAtivas,
  saveNormaRegulamentadora,
  getNaoConformidadesCriticasAbertas,
  getWork,
  getWorkFacts,
} from '../../lib/storage'
import { Work, NaoConformidade, NormaRegulamentadora, NormaVioladaNC, EvidenciaNC } from '../../lib/types'
import { generateNCPDF } from '../../lib/ncPDFGenerator'

const tiposNC = {
  tecnica: 'Técnica',
  administrativa: 'Administrativa',
  seguranca: 'Segurança',
  ambiental: 'Ambiental',
  qualidade: 'Qualidade',
}

const categoriasNC = {
  leve: 'Leve',
  media: 'Média',
  grave: 'Grave',
  critica: 'Crítica',
}

export default function NaoConformidades() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [ncs, setNcs] = useState<NaoConformidade[]>([])
  const [nrs, setNrs] = useState<NormaRegulamentadora[]>([])
  const [filtroObra, setFiltroObra] = useState<string>('todas')
  const [filtroStatus, setFiltroStatus] = useState<string>('todas')
  const [alertasNC, setAlertasNC] = useState<any[]>([])
  const [mostrarFormNovaNC, setMostrarFormNovaNC] = useState(false)
  const [mostrarFormNovaNR, setMostrarFormNovaNR] = useState(false)
  const [ncSelecionada, setNcSelecionada] = useState<string | null>(null)

  // Formulário Nova NC
  const [formNC, setFormNC] = useState({
    obraId: '',
    dataOcorrencia: new Date().toISOString().split('T')[0],
    categoria: 'leve' as const,
    tipo: 'tecnica' as const,
    localizacaoEspecifica: '',
    descricaoFato: '',
    normasVioladas: [] as NormaVioladaNC[],
    evidencias: [] as EvidenciaNC[],
    prazoCorrecao: '',
    responsavelCorrecao: '',
    vinculadoRDO: '',
    vinculadoVistoria: '',
    vinculadoChecklist: '',
  })

  // Formulário Nova NR
  const [formNR, setFormNR] = useState({
    codigo: '',
    titulo: '',
    orgaoEmissor: 'MTE',
    descricao: '',
    itensSubitens: [{ item: '', subitem: '', descricao: '' }],
    tipoAplicacao: 'ambas' as const,
    dataVigencia: new Date().toISOString().split('T')[0],
    situacao: 'ativa' as const,
    observacoesTecnicas: '',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      const ncsData = getAllNaoConformidades()
      setNcs(ncsData)

      const nrsData = getAllNormasRegulamentadoras()
      setNrs(nrsData)

      // Gerar alertas
      gerarAlertas(ncsData)
    }
  }, [])

  const gerarAlertas = (ncsData: NaoConformidade[]) => {
    const alertas: any[] = []
    const hoje = new Date()

    ncsData.forEach((nc) => {
      if (nc.status !== 'encerrada') {
        const prazo = new Date(nc.prazoCorrecao)
        const diasRestantes = Math.ceil((prazo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))

        if (nc.categoria === 'critica') {
          alertas.push({
            tipo: 'nc-critica',
            severidade: 'critica',
            mensagem: `NC CRÍTICA ABERTA: ${nc.numeroRegistro} - ${nc.obraNome}`,
            ncId: nc.id,
          })
        }

        if (diasRestantes < 0) {
          alertas.push({
            tipo: 'prazo-vencido',
            severidade: 'alta',
            mensagem: `Prazo de correção vencido: ${nc.numeroRegistro} - ${nc.obraNome}`,
            ncId: nc.id,
          })
        } else if (diasRestantes <= 3) {
          alertas.push({
            tipo: 'prazo-proximo',
            severidade: 'media',
            mensagem: `Prazo de correção próximo (${diasRestantes} dias): ${nc.numeroRegistro}`,
            ncId: nc.id,
          })
        }
      }
    })

    setAlertasNC(alertas)
  }

  const handleSalvarNR = () => {
    const novaNR: NormaRegulamentadora = {
      id: `nr-${Date.now()}`,
      codigo: formNR.codigo,
      titulo: formNR.titulo,
      orgaoEmissor: formNR.orgaoEmissor,
      descricao: formNR.descricao,
      itensSubitens: formNR.itensSubitens.filter((i) => i.item),
      tipoAplicacao: formNR.tipoAplicacao,
      dataVigencia: formNR.dataVigencia,
      situacao: formNR.situacao,
      observacoesTecnicas: formNR.observacoesTecnicas,
      historicoVersoes: [
        {
          versao: '1.0',
          data: new Date().toISOString(),
          responsavel: profile || 'Sistema',
          alteracoes: 'Versão inicial',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveNormaRegulamentadora(novaNR)
    setNrs([...nrs, novaNR])
    setMostrarFormNovaNR(false)
    setFormNR({
      codigo: '',
      titulo: '',
      orgaoEmissor: 'MTE',
      descricao: '',
      itensSubitens: [{ item: '', subitem: '', descricao: '' }],
      tipoAplicacao: 'ambas',
      dataVigencia: new Date().toISOString().split('T')[0],
      situacao: 'ativa',
      observacoesTecnicas: '',
    })
    alert('NR cadastrada com sucesso!')
  }

  const handleSalvarNC = () => {
    if (!formNC.obraId || !formNC.descricaoFato || !formNC.prazoCorrecao || !formNC.responsavelCorrecao) {
      alert('Preencha todos os campos obrigatórios!')
      return
    }

    if (formNC.normasVioladas.length === 0) {
      alert('Selecione pelo menos uma norma violada!')
      return
    }

    const obra = obras.find((o) => o.id === formNC.obraId)
    if (!obra) return

    const novaNC: NaoConformidade = {
      id: `nc-${Date.now()}`,
      numeroRegistro: getNextNCRegistroNumber(),
      obraId: formNC.obraId,
      obraNome: obra.nome,
      dataOcorrencia: formNC.dataOcorrencia,
      categoria: formNC.categoria,
      tipo: formNC.tipo,
      localizacaoEspecifica: formNC.localizacaoEspecifica,
      descricaoFato: formNC.descricaoFato,
      normasVioladas: formNC.normasVioladas,
      evidencias: formNC.evidencias,
      prazoCorrecao: formNC.prazoCorrecao,
      responsavelCorrecao: formNC.responsavelCorrecao,
      status: 'aberta',
      dataAbertura: new Date().toISOString(),
      vinculadoRDO: formNC.vinculadoRDO || undefined,
      vinculadoVistoria: formNC.vinculadoVistoria || undefined,
      vinculadoChecklist: formNC.vinculadoChecklist || undefined,
      fiscalNome: profile === 'fiscal' ? 'Fiscal' : 'Sistema',
      fiscalId: profile || 'sistema',
      logs: [
        {
          id: `log-${Date.now()}`,
          usuario: profile || 'Sistema',
          acao: 'criacao',
          data: new Date().toISOString(),
          detalhes: 'NC criada',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveNaoConformidade(novaNC)
    setNcs([...ncs, novaNC])
    setMostrarFormNovaNC(false)
    setFormNC({
      obraId: '',
      dataOcorrencia: new Date().toISOString().split('T')[0],
      categoria: 'leve',
      tipo: 'tecnica',
      localizacaoEspecifica: '',
      descricaoFato: '',
      normasVioladas: [],
      evidencias: [],
      prazoCorrecao: '',
      responsavelCorrecao: '',
      vinculadoRDO: '',
      vinculadoVistoria: '',
      vinculadoChecklist: '',
    })
    gerarAlertas([...ncs, novaNC])
    alert('NC registrada com sucesso!')
  }

  const handleExportarPDF = (nc: NaoConformidade) => {
    const obra = getWork(nc.obraId)
    if (!obra) {
      alert('Obra não encontrada!')
      return
    }

    const facts = getWorkFacts(nc.obraId)
    generateNCPDF({ nc, obra, facts })
  }

  const handleAdicionarNormaViolada = () => {
    const nrSelecionada = nrs.find((nr) => nr.codigo === formNR.codigo)
    if (!nrSelecionada) {
      alert('Selecione uma NR cadastrada primeiro!')
      return
    }

    const novaNormaViolada: NormaVioladaNC = {
      nrId: nrSelecionada.id,
      codigoNR: nrSelecionada.codigo,
      tituloNR: nrSelecionada.titulo,
      itemSubitem: '',
      descricaoViolacao: '',
    }

    setFormNC({
      ...formNC,
      normasVioladas: [...formNC.normasVioladas, novaNormaViolada],
    })
  }

  const ncsFiltradas = ncs.filter((nc) => {
    if (filtroObra !== 'todas' && nc.obraId !== filtroObra) return false
    if (filtroStatus !== 'todas' && nc.status !== filtroStatus) return false
    return true
  })

  const ncsCriticasAbertas = getNaoConformidadesCriticasAbertas()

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
                ⚠️ NC - Não Conformidade
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
                <strong>Objetivo:</strong> Registrar, acompanhar e encerrar Não Conformidades (NC).
                <br />
                <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174 | Normas Regulamentadoras (NRs)
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setMostrarFormNovaNR(true)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ➕ Nova NR
              </button>
              <button
                onClick={() => setMostrarFormNovaNC(true)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ➕ Nova NC
              </button>
            </div>
          </div>

          {/* Bloqueio de Pagamento */}
          {ncsCriticasAbertas.length > 0 && (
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
                🚫 PAGAMENTO BLOQUEADO
              </p>
              <p style={{ color: '#fca5a5', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
                Existem {ncsCriticasAbertas.length} NC(s) crítica(s) aberta(s). O pagamento está bloqueado até que todas
                sejam encerradas.
              </p>
            </div>
          )}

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
              🚫 REGRA CRÍTICA
            </p>
            <p style={{ color: '#fca5a5', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Toda NC deve estar vinculada a uma norma regulamentadora cadastrada. NC não encerrada gera alerta automático
              ao Gestor. O sistema bloqueia pagamento com NC crítica aberta.
            </p>
          </div>
        </div>

        {/* Formulário Nova NR */}
        {mostrarFormNovaNR && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
          >
            <div
              style={{
                backgroundColor: '#1e293b',
                padding: '32px',
                borderRadius: '8px',
                maxWidth: '800px',
                width: '90%',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>➕ Nova Norma Regulamentadora</h2>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Código da Norma *
                    </label>
                    <input
                      type="text"
                      value={formNR.codigo}
                      onChange={(e) => setFormNR({ ...formNR, codigo: e.target.value })}
                      placeholder="Ex: NR-18, NR-10"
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
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Órgão Emissor *
                    </label>
                    <select
                      value={formNR.orgaoEmissor}
                      onChange={(e) => setFormNR({ ...formNR, orgaoEmissor: e.target.value })}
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
                      <option value="MTE">MTE</option>
                      <option value="ABNT">ABNT</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                    Título da Norma *
                  </label>
                  <input
                    type="text"
                    value={formNR.titulo}
                    onChange={(e) => setFormNR({ ...formNR, titulo: e.target.value })}
                    placeholder="Ex: Segurança na Construção"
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
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                    Descrição Resumida *
                  </label>
                  <textarea
                    value={formNR.descricao}
                    onChange={(e) => setFormNR({ ...formNR, descricao: e.target.value })}
                    placeholder="Descrição da norma..."
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                      resize: 'vertical',
                    }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Tipo de Aplicação *
                    </label>
                    <select
                      value={formNR.tipoAplicacao}
                      onChange={(e) => setFormNR({ ...formNR, tipoAplicacao: e.target.value as any })}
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
                      <option value="obras-publicas">Obras Públicas</option>
                      <option value="obras-privadas">Obras Privadas</option>
                      <option value="ambas">Ambas</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Data de Vigência *
                    </label>
                    <input
                      type="date"
                      value={formNR.dataVigencia}
                      onChange={(e) => setFormNR({ ...formNR, dataVigencia: e.target.value })}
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
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setMostrarFormNovaNR(false)}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#64748b',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSalvarNR}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#22c55e',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    Salvar NR
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Formulário Nova NC - Continua na próxima parte devido ao tamanho */}
        {mostrarFormNovaNC && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
          >
            <div
              style={{
                backgroundColor: '#1e293b',
                padding: '32px',
                borderRadius: '8px',
                maxWidth: '1000px',
                width: '90%',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Nova Não Conformidade</h2>
                <button
                  onClick={() => setMostrarFormNovaNC(false)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#64748b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
              </div>

              <div style={{ display: 'grid', gap: '16px' }}>
                {/* Campos Obrigatórios */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Obra *
                    </label>
                    <select
                      value={formNC.obraId}
                      onChange={(e) => setFormNC({ ...formNC, obraId: e.target.value })}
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
                      <option value="">Selecione uma obra...</option>
                      {obras.map((obra) => (
                        <option key={obra.id} value={obra.id}>
                          {obra.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Data da Ocorrência *
                    </label>
                    <input
                      type="date"
                      value={formNC.dataOcorrencia}
                      onChange={(e) => setFormNC({ ...formNC, dataOcorrencia: e.target.value })}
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
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Categoria *
                    </label>
                    <select
                      value={formNC.categoria}
                      onChange={(e) => setFormNC({ ...formNC, categoria: e.target.value as any })}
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
                      <option value="leve">Leve</option>
                      <option value="media">Média</option>
                      <option value="grave">Grave</option>
                      <option value="critica">Crítica</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Tipo *
                    </label>
                    <select
                      value={formNC.tipo}
                      onChange={(e) => setFormNC({ ...formNC, tipo: e.target.value as any })}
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
                      {Object.entries(tiposNC).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                    Localização Específica *
                  </label>
                  <input
                    type="text"
                    value={formNC.localizacaoEspecifica}
                    onChange={(e) => setFormNC({ ...formNC, localizacaoEspecifica: e.target.value })}
                    placeholder="Ex: Pavimento 2, Eixo 4"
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
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                    Descrição do Fato *
                  </label>
                  <textarea
                    value={formNC.descricaoFato}
                    onChange={(e) => setFormNC({ ...formNC, descricaoFato: e.target.value })}
                    placeholder="Descreva o que está desconforme..."
                    rows={6}
                    style={{
                      width: '100%',
                      padding: '10px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                      resize: 'vertical',
                    }}
                  />
                </div>

                {/* Normas Violadas */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px' }}>
                      Normas Violadas *
                    </label>
                    <select
                      onChange={(e) => {
                        const nrSelecionada = nrs.find((nr) => nr.id === e.target.value)
                        if (nrSelecionada) {
                          const novaNorma: NormaVioladaNC = {
                            nrId: nrSelecionada.id,
                            codigoNR: nrSelecionada.codigo,
                            tituloNR: nrSelecionada.titulo,
                            itemSubitem: '',
                            descricaoViolacao: '',
                          }
                          setFormNC({
                            ...formNC,
                            normasVioladas: [...formNC.normasVioladas, novaNorma],
                          })
                          e.target.value = ''
                        }
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="">➕ Adicionar NR</option>
                      {nrs.filter((nr) => nr.situacao === 'ativa').map((nr) => (
                        <option key={nr.id} value={nr.id}>
                          {nr.codigo} - {nr.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formNC.normasVioladas.map((nv, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '12px',
                        backgroundColor: '#020617',
                        borderRadius: '6px',
                        marginBottom: '8px',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr auto',
                        gap: '8px',
                      }}
                    >
                      <div>
                        <div style={{ color: '#94a3b8', fontSize: '11px' }}>NR: {nv.codigoNR}</div>
                        <input
                          type="text"
                          placeholder="Item/Subitem"
                          value={nv.itemSubitem}
                          onChange={(e) => {
                            const novasNormas = [...formNC.normasVioladas]
                            novasNormas[index].itemSubitem = e.target.value
                            setFormNC({ ...formNC, normasVioladas: novasNormas })
                          }}
                          style={{
                            width: '100%',
                            padding: '6px',
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '4px',
                            color: '#ffffff',
                            fontSize: '12px',
                            marginTop: '4px',
                          }}
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          placeholder="Descrição da violação"
                          value={nv.descricaoViolacao}
                          onChange={(e) => {
                            const novasNormas = [...formNC.normasVioladas]
                            novasNormas[index].descricaoViolacao = e.target.value
                            setFormNC({ ...formNC, normasVioladas: novasNormas })
                          }}
                          style={{
                            width: '100%',
                            padding: '6px',
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '4px',
                            color: '#ffffff',
                            fontSize: '12px',
                            marginTop: '20px',
                          }}
                        />
                      </div>
                      <button
                        onClick={() => {
                          const novasNormas = formNC.normasVioladas.filter((_, i) => i !== index)
                          setFormNC({ ...formNC, normasVioladas: novasNormas })
                        }}
                        style={{
                          padding: '8px',
                          backgroundColor: '#dc2626',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Prazo para Correção *
                    </label>
                    <input
                      type="date"
                      value={formNC.prazoCorrecao}
                      onChange={(e) => setFormNC({ ...formNC, prazoCorrecao: e.target.value })}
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
                    <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>
                      Responsável pela Correção *
                    </label>
                    <input
                      type="text"
                      value={formNC.responsavelCorrecao}
                      onChange={(e) => setFormNC({ ...formNC, responsavelCorrecao: e.target.value })}
                      placeholder="Nome do responsável"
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
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setMostrarFormNovaNC(false)}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#64748b',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSalvarNC}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: '#22c55e',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    Salvar NC
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alertas */}
        {alertasNC.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', color: '#dc2626' }}>
              🚨 Alertas
            </h2>
            <div style={{ display: 'grid', gap: '12px' }}>
              {alertasNC.map((alerta, index) => (
                <div
                  key={index}
                  style={{
                    padding: '16px',
                    backgroundColor: alerta.severidade === 'critica' ? '#7f1d1d' : alerta.severidade === 'alta' ? '#7f1d1d' : '#78350f',
                    border: `2px solid ${alerta.severidade === 'critica' || alerta.severidade === 'alta' ? '#dc2626' : '#f59e0b'}`,
                    borderRadius: '8px',
                  }}
                >
                  <p style={{ color: alerta.severidade === 'critica' || alerta.severidade === 'alta' ? '#fca5a5' : '#fcd34d', fontSize: '13px', margin: 0 }}>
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
                Filtrar por Status
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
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
                <option value="todas">Todos os Status</option>
                <option value="aberta">Aberta</option>
                <option value="em-correcao">Em Correção</option>
                <option value="encerrada">Encerrada</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de NCs */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Não Conformidades Registradas
          </h2>
          {ncsFiltradas.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhuma não conformidade registrada ainda.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {ncsFiltradas.map((nc) => (
                <div
                  key={nc.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: `2px solid ${nc.categoria === 'critica' ? '#dc2626' : nc.categoria === 'grave' ? '#f59e0b' : '#64748b'}`,
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: nc.categoria === 'critica' ? '#dc2626' : nc.categoria === 'grave' ? '#f59e0b' : '#64748b',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {nc.numeroRegistro} - {categoriasNC[nc.categoria]}
                        </span>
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
                          {tiposNC[nc.tipo as keyof typeof tiposNC]}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {new Date(nc.dataOcorrencia).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                        {nc.obraNome}
                      </h3>
                      <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '12px' }}>{nc.descricaoFato}</p>
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                          <strong>Normas Violadas:</strong>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {nc.normasVioladas.map((nv, index) => (
                            <span
                              key={index}
                              style={{
                                padding: '4px 8px',
                                backgroundColor: '#7f1d1d',
                                borderRadius: '4px',
                                fontSize: '11px',
                                color: '#fca5a5',
                              }}
                            >
                              {nv.codigoNR} {nv.itemSubitem ? `- ${nv.itemSubitem}` : ''}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                        <div>
                          <strong>Responsável pela Correção:</strong> {nc.responsavelCorrecao}
                        </div>
                        <div>
                          <strong>Prazo de Correção:</strong> {new Date(nc.prazoCorrecao).toLocaleDateString('pt-BR')}
                        </div>
                        <div>
                          <strong>Status:</strong> {nc.status === 'aberta' ? 'Aberta' : nc.status === 'em-correcao' ? 'Em Correção' : 'Encerrada'}
                        </div>
                        <div>
                          <strong>Fiscal:</strong> {nc.fiscalNome}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <button
                        onClick={() => handleExportarPDF(nc)}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#3b82f6',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                        }}
                      >
                        📄 Exportar PDF
                      </button>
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
            "Não conformidade sem norma não existe.
            <br />
            Norma sem evidência não vale.
            <br />
            Evidência sem PDF não é auditável."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}
