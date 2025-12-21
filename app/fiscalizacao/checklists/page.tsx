'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import {
  getAllWorks,
  getAllChecklists,
  saveChecklist,
  getNextChecklistRegistroNumber,
  getAllModelosInspecao,
  getModelosAtivos,
  saveModeloInspecao,
  getAllEMRs,
  saveEMR,
  getWork,
  getWorkFacts,
} from '../../lib/storage'
import { Work, Checklist, ModeloInspecao, ItemChecklist, EMR } from '../../lib/types'
import { generateChecklistPDF } from '../../lib/checklistPDFGenerator'
import { saveNaoConformidade, getNextNCRegistroNumber } from '../../lib/storage'
import { NaoConformidade, NormaVioladaNC } from '../../lib/types'

// Modelos padrão de inspeção baseados em NRs
const modelosPadrao: ModeloInspecao[] = [
  {
    id: 'vistoria-inicial',
    codigo: 'VIST-INICIAL',
    titulo: 'Vistoria Inicial (Marco Zero)',
    descricao: 'Vistoria inicial da obra para estabelecimento do marco zero',
    tipo: 'vistoria-inicial',
    normasAplicaveis: ['NR-18', 'NR-01'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Acesso livre e seguro à área da obra?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Terreno limpo, nivelado e sem interferências aparentes?', nivel: 1, obrigatorio: true },
      { id: '3', descricao: 'Existência de infraestruturas próximas (postes, redes)?', nivel: 1, obrigatorio: true },
      { id: '4', descricao: 'Locação do gabarito/eixos conferidos conforme projeto?', nivel: 1, obrigatorio: true },
      { id: '5', descricao: 'Áreas de escavação e fundação demarcadas?', nivel: 1, obrigatorio: true },
      { id: '6', descricao: 'ART de Execução quitada e entregue?', nivel: 1, obrigatorio: true },
      { id: '7', descricao: 'Livro/Diário de Obras aberto e rubricado?', nivel: 1, obrigatorio: true },
      { id: '8', descricao: 'Registro fotográfico inicial realizado (mínimo 4 fotos)?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'mobilizacao-seguranca',
    codigo: 'MOB-DD',
    titulo: 'Mobilização e Segurança (DD)',
    descricao: 'Checklist de mobilização e segurança da obra',
    tipo: 'mobilizacao',
    normasAplicaveis: ['NR-18', 'NR-06', 'NR-01'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Instalações provisórias (escritório, sanitários) instaladas?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Canteiro de obras sinalizado e isolado?', nivel: 1, obrigatorio: true },
      { id: '3', descricao: 'EPIs disponíveis conforme NR-06?', nivel: 1, obrigatorio: true },
      { id: '4', descricao: 'Placa de identificação da obra instalada?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'nr-18-nr-10',
    codigo: 'NR-18-NR-10',
    titulo: 'NR-18 & NR-10 - Segurança do Trabalho',
    descricao: 'Checklist de segurança do trabalho conforme NR-18 e NR-10',
    tipo: 'nr',
    normasAplicaveis: ['NR-18', 'NR-10'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Proteções coletivas instaladas conforme NR-18?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Instalações elétricas conforme NR-10?', nivel: 1, obrigatorio: true },
      { id: '3', descricao: 'Sinalização de segurança visível?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'nbr-5410',
    codigo: 'NBR-5410',
    titulo: 'NBR 5410 - Instalações Elétricas BT',
    descricao: 'Checklist de instalações elétricas de baixa tensão conforme NBR 5410',
    tipo: 'nbr',
    normasAplicaveis: ['NBR 5410'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Instalações elétricas conforme NBR 5410?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Proteções elétricas instaladas e testadas?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'nbr-14039',
    codigo: 'NBR-14039',
    titulo: 'NBR 14039 - Média Tensão',
    descricao: 'Checklist de instalações elétricas de média tensão conforme NBR 14039',
    tipo: 'nbr',
    normasAplicaveis: ['NBR 14039'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Subestação com acesso restrito, sinalizado e com piso isolante?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Distâncias mínimas de segurança em relação aos barramentos estão sendo respeitadas?', nivel: 1, obrigatorio: true },
      { id: '3', descricao: 'Equipamentos (disjuntores, chaves, transformadores) estão identificados?', nivel: 1, obrigatorio: true },
      { id: '4', descricao: 'Malha de aterramento da subestação foi executada e medida (laudo)?', nivel: 1, obrigatorio: true },
      { id: '5', descricao: 'Iluminação de emergência na subestação está funcional?', nivel: 1, obrigatorio: true },
      { id: '6', descricao: 'Extintores de CO2 ou pó ABC estão posicionados e válidos?', nivel: 1, obrigatorio: true },
      { id: '7', descricao: 'Existe diagrama unifilar atualizado e visível na entrada da subestação?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'nbr-5419',
    codigo: 'NBR-5419',
    titulo: 'NBR 5419 - SPDA',
    descricao: 'Checklist de sistema de proteção contra descargas atmosféricas conforme NBR 5419',
    tipo: 'nbr',
    normasAplicaveis: ['NBR 5419'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Sistema de proteção contra descargas atmosféricas instalado?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Aterramento do SPDA conforme NBR 5419?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'nr-35',
    codigo: 'NR-35',
    titulo: 'NR-35 - Trabalho em Altura',
    descricao: 'Checklist de trabalho em altura conforme NR-35',
    tipo: 'nr',
    normasAplicaveis: ['NR-35'],
    emrsAplicaveis: [],
    itens: [
      { id: '1', descricao: 'Equipamentos de proteção contra quedas instalados?', nivel: 1, obrigatorio: true },
      { id: '2', descricao: 'Permissão de trabalho em altura emitida?', nivel: 1, obrigatorio: true },
    ],
    versao: '1.0',
    situacao: 'ativa',
    historicoVersoes: [
      { versao: '1.0', data: new Date().toISOString(), responsavel: 'Sistema', alteracoes: 'Versão inicial' },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

export default function Checklists() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [checklists, setChecklists] = useState<Checklist[]>([])
  const [modelos, setModelos] = useState<ModeloInspecao[]>([])
  const [emrs, setEmrs] = useState<EMR[]>([])
  const [mostrarHistorico, setMostrarHistorico] = useState(false)

  // Estado do formulário
  const [obraSelecionada, setObraSelecionada] = useState<string>('')
  const [ambienteLocal, setAmbienteLocal] = useState<string>('')
  const [modeloSelecionado, setModeloSelecionado] = useState<string>('')
  const [itens, setItens] = useState<ItemChecklist[]>([])
  const [observacoesGerais, setObservacoesGerais] = useState<string>('')
  const [assinaturaInspetor, setAssinaturaInspetor] = useState<{
    nome: string
    cargo: string
    crea?: string
  }>({ nome: '', cargo: '' })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      const checklistsData = getAllChecklists()
      setChecklists(checklistsData)

      // Inicializar modelos padrão se não existirem
      const modelosExistentes = getAllModelosInspecao()
      if (modelosExistentes.length === 0) {
        modelosPadrao.forEach((modelo) => {
          saveModeloInspecao(modelo)
        })
        setModelos(modelosPadrao)
      } else {
        setModelos(modelosExistentes.filter((m) => m.situacao === 'ativa'))
      }

      const emrsData = getAllEMRs()
      setEmrs(emrsData)
    }
  }, [])

  // Quando selecionar um modelo, carregar seus itens
  useEffect(() => {
    if (modeloSelecionado) {
      const modelo = modelos.find((m) => m.id === modeloSelecionado)
      if (modelo) {
        const novosItens: ItemChecklist[] = modelo.itens.map((item) => ({
          id: item.id,
          descricao: item.descricao,
          status: 'nao-aplicavel',
          nivel: item.nivel,
          vinculadoEMR: undefined,
          vinculadoNR: modelo.normasAplicaveis[0],
        }))
        setItens(novosItens)
      }
    }
  }, [modeloSelecionado, modelos])

  const handleSalvar = () => {
    if (!obraSelecionada || !modeloSelecionado) {
      alert('Selecione uma obra e um modelo de inspeção!')
      return
    }

    const obra = obras.find((o) => o.id === obraSelecionada)
    if (!obra) return

    const modelo = modelos.find((m) => m.id === modeloSelecionado)
    if (!modelo) return

    const novoChecklist: Checklist = {
      id: `chk-${Date.now()}`,
      numeroRegistro: getNextChecklistRegistroNumber(),
      obraId: obraSelecionada,
      obraNome: obra.nome,
      ambienteLocal,
      modeloInspecaoId: modeloSelecionado,
      modeloInspecaoTitulo: modelo.titulo,
      normasAplicaveis: modelo.normasAplicaveis,
      emrsAplicaveis: modelo.emrsAplicaveis,
      itens,
      observacoesGerais,
      assinaturaInspetor: assinaturaInspetor.nome
        ? {
            nome: assinaturaInspetor.nome,
            cargo: assinaturaInspetor.cargo,
            crea: assinaturaInspetor.crea,
            data: new Date().toISOString().split('T')[0],
            hora: new Date().toLocaleTimeString('pt-BR'),
          }
        : undefined,
      dataInspecao: new Date().toISOString(),
      preenchido: true,
      fiscalNome: profile === 'fiscal' ? 'Fiscal' : 'Sistema',
      fiscalId: profile || 'sistema',
      logs: [
        {
          id: `log-${Date.now()}`,
          usuario: profile || 'Sistema',
          acao: 'criacao',
          data: new Date().toISOString(),
          detalhes: 'Checklist criado',
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveChecklist(novoChecklist)
    setChecklists([...checklists, novoChecklist])

    // Limpar formulário
    setObraSelecionada('')
    setAmbienteLocal('')
    setModeloSelecionado('')
    setItens([])
    setObservacoesGerais('')
    setAssinaturaInspetor({ nome: '', cargo: '' })

    alert('Checklist salvo com sucesso!')
  }

  const handleSalvarEGerarPDF = () => {
    handleSalvar()

    // Aguardar um pouco para garantir que o checklist foi salvo
    setTimeout(() => {
      const checklistSalvo = getAllChecklists().find((c) => c.numeroRegistro === getNextChecklistRegistroNumber())
      if (checklistSalvo) {
        const obra = getWork(checklistSalvo.obraId)
        if (obra) {
          const facts = getWorkFacts(checklistSalvo.obraId)
          generateChecklistPDF({ checklist: checklistSalvo, obra, facts })
        }
      }
    }, 500)
  }

  const handleGerarNC = (itemId: string) => {
    const item = itens.find((i) => i.id === itemId)
    if (!item || item.status !== 'nao-conforme') {
      alert('Apenas itens marcados como Não Conforme podem gerar NC!')
      return
    }

    if (!obraSelecionada) {
      alert('Selecione uma obra primeiro!')
      return
    }

    const obra = obras.find((o) => o.id === obraSelecionada)
    if (!obra) return

    const modelo = modelos.find((m) => m.id === modeloSelecionado)
    if (!modelo) return

    // Criar NC automaticamente
    const normasVioladas: NormaVioladaNC[] = []
    if (item.vinculadoNR) {
      normasVioladas.push({
        nrId: item.vinculadoNR,
        codigoNR: item.vinculadoNR,
        tituloNR: item.vinculadoNR,
        itemSubitem: '',
        descricaoViolacao: item.descricao,
      })
    }

    const novaNC: NaoConformidade = {
      id: `nc-${Date.now()}`,
      numeroRegistro: getNextNCRegistroNumber(),
      obraId: obraSelecionada,
      obraNome: obra.nome,
      dataOcorrencia: new Date().toISOString(),
      categoria: 'grave',
      tipo: 'tecnica',
      localizacaoEspecifica: ambienteLocal || obra.local || '-',
      descricaoFato: item.descricao + (item.observacao ? ` - Observação: ${item.observacao}` : ''),
      normasVioladas,
      evidencias: [],
      prazoCorrecao: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 dias
      responsavelCorrecao: 'A definir',
      status: 'aberta',
      dataAbertura: new Date().toISOString(),
      vinculadoChecklist: `chk-${Date.now()}`,
      fiscalNome: profile === 'fiscal' ? 'Fiscal' : 'Sistema',
      fiscalId: profile || 'sistema',
      logs: [
        {
          id: `log-${Date.now()}`,
          usuario: profile || 'Sistema',
          acao: 'criacao',
          data: new Date().toISOString(),
          detalhes: `NC gerada automaticamente do checklist - Item: ${item.descricao}`,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveNaoConformidade(novaNC)
    alert(`NC ${novaNC.numeroRegistro} gerada automaticamente!`)
  }

  const handleAdicionarItem = () => {
    const novoItem: ItemChecklist = {
      id: `item-${Date.now()}`,
      descricao: '',
      status: 'nao-aplicavel',
      nivel: 1,
    }
    setItens([...itens, novoItem])
  }

  const handleAtualizarItem = (itemId: string, campo: keyof ItemChecklist, valor: any) => {
    setItens((prevItens) =>
      prevItens.map((item) => {
        if (item.id === itemId) {
          return { ...item, [campo]: valor }
        }
        return item
      })
    )
  }

  const handleRemoverItem = (itemId: string) => {
    setItens((prevItens) => prevItens.filter((item) => item.id !== itemId))
  }

  const modeloAtual = modelos.find((m) => m.id === modeloSelecionado)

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
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#22c55e' }}>✅</span>
              Módulo de Checklists
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>
              Inspeções Técnicas, Normas (NR/NBR) e Auditoria
            </p>
          </div>
          <button
            onClick={() => setMostrarHistorico(!mostrarHistorico)}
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
            Ver Histórico
          </button>
        </div>

        {mostrarHistorico ? (
          /* Histórico de Checklists */
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Histórico de Checklists</h2>
            {checklists.length === 0 ? (
              <div
                style={{
                  padding: '48px',
                  backgroundColor: '#020617',
                  border: '1px dashed #334155',
                  borderRadius: '8px',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum checklist registrado ainda.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '16px' }}>
                {checklists.map((checklist) => (
                  <div
                    key={checklist.id}
                    style={{
                      padding: '20px',
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                          {checklist.numeroRegistro} - {checklist.modeloInspecaoTitulo}
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>
                          {checklist.obraNome} | {checklist.ambienteLocal}
                        </p>
                        <p style={{ color: '#64748b', fontSize: '12px' }}>
                          {new Date(checklist.dataInspecao).toLocaleDateString('pt-BR')} | {checklist.fiscalNome}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          const obra = getWork(checklist.obraId)
                          if (obra) {
                            const facts = getWorkFacts(checklist.obraId)
                            generateChecklistPDF({ checklist, obra, facts })
                          }
                        }}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#3b82f6',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        📄 PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => setMostrarHistorico(false)}
              style={{
                marginTop: '24px',
                padding: '10px 20px',
                backgroundColor: '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              ← Voltar
            </button>
          </div>
        ) : (
          /* Formulário de Checklist */
          <div>
            {/* Seleção de Obra e Ambiente */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Selecione a Obra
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
                    }}
                  >
                    <option value="">Selecione uma obra...</option>
                    {obras.map((obra) => (
                      <option key={obra.id} value={obra.id}>
                        {obra.nome} - {obra.unidade}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Ambiente / Local
                  </label>
                  <input
                    type="text"
                    value={ambienteLocal}
                    onChange={(e) => setAmbienteLocal(e.target.value)}
                    placeholder="Ex: Térreo - Sala 01, Fachada Norte..."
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
            </div>

            {/* Modelos de Inspeção */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>MODELO DE INSPEÇÃO</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {modelos.map((modelo) => (
                  <button
                    key={modelo.id}
                    onClick={() => setModeloSelecionado(modelo.id)}
                    style={{
                      padding: '12px 20px',
                      backgroundColor: modeloSelecionado === modelo.id ? '#3b82f6' : '#1e293b',
                      color: '#ffffff',
                      border: modeloSelecionado === modelo.id ? '2px solid #3b82f6' : '1px solid #334155',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    {modelo.tipo === 'vistoria-inicial' && '📄'}
                    {modelo.tipo === 'mobilizacao' && '🏗️'}
                    {modelo.tipo === 'nr' && '⛑️'}
                    {modelo.tipo === 'nbr' && '⚡'}
                    {modelo.titulo}
                  </button>
                ))}
              </div>
            </div>

            {/* Lista de Itens do Checklist */}
            {modeloSelecionado && modeloAtual && (
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  marginBottom: '24px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
                      {modeloAtual.titulo}
                    </h2>
                    <span
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#334155',
                        borderRadius: '4px',
                        fontSize: '11px',
                        color: '#94a3b8',
                      }}
                    >
                      Nível 1
                    </span>
                  </div>
                  <button
                    onClick={handleAdicionarItem}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#22c55e',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                    }}
                  >
                    ➕ Adicionar Novo Item
                  </button>
                </div>

                <div style={{ display: 'grid', gap: '12px' }}>
                  {itens.map((item, index) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '16px',
                        backgroundColor: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'start', gap: '12px', marginBottom: '12px' }}>
                        <span style={{ color: '#3b82f6', fontSize: '18px' }}>✓</span>
                        <div style={{ flex: 1 }}>
                          {item.descricao ? (
                            <p style={{ color: '#ffffff', fontSize: '14px', margin: 0 }}>{item.descricao}</p>
                          ) : (
                            <input
                              type="text"
                              value={item.descricao}
                              onChange={(e) => handleAtualizarItem(item.id, 'descricao', e.target.value)}
                              placeholder="Descrição do item..."
                              style={{
                                width: '100%',
                                padding: '8px',
                                backgroundColor: '#0f172a',
                                border: '1px solid #334155',
                                borderRadius: '4px',
                                color: '#ffffff',
                                fontSize: '14px',
                              }}
                            />
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            onClick={() => handleAtualizarItem(item.id, 'status', 'conforme')}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: item.status === 'conforme' ? '#22c55e' : '#1e293b',
                              color: '#ffffff',
                              border: item.status === 'conforme' ? '2px solid #22c55e' : '1px solid #334155',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            ✓ OK
                          </button>
                          <button
                            onClick={() => handleAtualizarItem(item.id, 'status', 'nao-conforme')}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: item.status === 'nao-conforme' ? '#dc2626' : '#1e293b',
                              color: '#ffffff',
                              border: item.status === 'nao-conforme' ? '2px solid #dc2626' : '1px solid #334155',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            ✗ NC
                          </button>
                          <button
                            onClick={() => handleAtualizarItem(item.id, 'status', 'nao-aplicavel')}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: item.status === 'nao-aplicavel' ? '#64748b' : '#1e293b',
                              color: '#ffffff',
                              border: item.status === 'nao-aplicavel' ? '2px solid #64748b' : '1px solid #334155',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                            }}
                          >
                            — NA
                          </button>
                          {item.status === 'nao-conforme' && (
                            <button
                              onClick={() => handleGerarNC(item.id)}
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#f59e0b',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                              }}
                              title="Gerar NC automaticamente"
                            >
                              ⚠️ Gerar NC
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoverItem(item.id)}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>

                      {/* Campo de Observação */}
                      <div style={{ marginTop: '12px', paddingLeft: '30px' }}>
                        <textarea
                          value={item.observacao || ''}
                          onChange={(e) => handleAtualizarItem(item.id, 'observacao', e.target.value)}
                          placeholder="Observação sobre este item..."
                          rows={2}
                          style={{
                            width: '100%',
                            padding: '8px',
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '4px',
                            color: '#ffffff',
                            fontSize: '13px',
                            resize: 'vertical',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Botão para adicionar novo item */}
                <button
                  onClick={handleAdicionarItem}
                  style={{
                    marginTop: '16px',
                    width: '100%',
                    padding: '12px',
                    backgroundColor: 'transparent',
                    border: '2px dashed #334155',
                    borderRadius: '6px',
                    color: '#94a3b8',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  ➕ Adicionar Novo Item à Lista
                </button>
              </div>
            )}

            {/* Observações Gerais */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
                OBSERVAÇÕES GERAIS DO RELATÓRIO
              </h2>
              <textarea
                value={observacoesGerais}
                onChange={(e) => setObservacoesGerais(e.target.value)}
                placeholder="Comentários adicionais sobre a inspeção..."
                rows={6}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  resize: 'vertical',
                }}
              />
            </div>

            {/* Assinatura */}
            <div
              style={{
                padding: '20px',
                backgroundColor: '#020617',
                border: '1px solid #334155',
                borderRadius: '8px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
                Assinatura do Inspetor / Responsável Técnico
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <input
                  type="text"
                  value={assinaturaInspetor.nome}
                  onChange={(e) => setAssinaturaInspetor({ ...assinaturaInspetor, nome: e.target.value })}
                  placeholder="Nome completo"
                  style={{
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="text"
                  value={assinaturaInspetor.cargo}
                  onChange={(e) => setAssinaturaInspetor({ ...assinaturaInspetor, cargo: e.target.value })}
                  placeholder="Cargo"
                  style={{
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
                <input
                  type="text"
                  value={assinaturaInspetor.crea || ''}
                  onChange={(e) => setAssinaturaInspetor({ ...assinaturaInspetor, crea: e.target.value })}
                  placeholder="CREA (opcional)"
                  style={{
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div
                style={{
                  minHeight: '100px',
                  padding: '16px',
                  backgroundColor: '#0f172a',
                  border: '2px dashed #334155',
                  borderRadius: '6px',
                  color: '#64748b',
                  fontSize: '12px',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Anexar arquivo ou desenhar no quadro pontilhado
              </div>
            </div>

            {/* Botões de Ação */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setObraSelecionada('')
                  setAmbienteLocal('')
                  setModeloSelecionado('')
                  setItens([])
                  setObservacoesGerais('')
                  setAssinaturaInspetor({ nome: '', cargo: '' })
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSalvar}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#22c55e',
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
                💾 Salvar
              </button>
              <button
                onClick={handleSalvarEGerarPDF}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#22c55e',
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
                📄 Salvar e Gerar PDF
              </button>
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
                "Checklist não é formulário.
                <br />
                Checklist é evidência técnica, legal e auditável."
              </p>
              <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
                Documentação Interna - Lei 14.133/2021
              </p>
            </div>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}
