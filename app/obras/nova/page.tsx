'use client'

import { useProfile } from '../../contexts/ProfileContext'
import MenuGestor from '../../components/MenuGestor'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Work,
  WorkDocument,
  WorkDocumentField,
  DocumentType,
  DocumentStatus,
  Discipline,
  MeasurementType,
} from '../../lib/types'
import { saveWork, getWork, saveDocument, getDocumentsByWork, saveDocumentField, saveResponsavel, getResponsaveisByWork, deleteResponsaveisByWork } from '../../lib/storage'
import { extractDocumentData, mergeExtractedData } from '../../lib/documentExtractor'
import { extractPortariaData } from '../../lib/portariaExtractor'
import { Responsavel } from '../../lib/types'
import Tooltip from '../../components/Tooltip'

// Definição das fases e documentos conforme Lei 14.133/2021
const DOCUMENT_PHASES = {
  1: {
    title: 'FASE 1 – PLANEJAMENTO DA CONTRATAÇÃO',
    documents: [
      {
        type: 'DFD_DOD' as DocumentType,
        label: 'DOD – Documento de Oficialização da Demanda',
        required: true,
        tooltip: `Documento que formaliza a necessidade da obra, apresenta a justificativa, o alinhamento com o interesse público e a unidade demandante. Base do planejamento da contratação.

Base Legal: Lei 14.133/2021, Art. 8º e Art. 11.`,
      },
      {
        type: 'ETP' as DocumentType,
        label: 'ETP – Estudo Técnico Preliminar',
        required: true,
        tooltip: `Estudo técnico que define a solução escolhida, analisa alternativas, estima custos, prazo e avalia a viabilidade técnica e econômica da contratação.

Base Legal: Lei 14.133/2021, Art. 11.`,
      },
      {
        type: 'RISCOS' as DocumentType,
        label: 'Análise / Mapa de Riscos da Contratação',
        required: false,
        tooltip: `Identificação dos riscos técnicos, financeiros e operacionais da contratação, com estratégias de mitigação e responsáveis.

Base Legal: Lei 14.133/2021, Arts. 82 e 169.`,
      },
    ],
  },
  2: {
    title: 'FASE 2 – DEFINIÇÃO DO OBJETO (TÉCNICO)',
    documents: [
      {
        type: 'TR_PROJETO' as DocumentType,
        label: 'Termo de Referência (TR) ou Projeto Básico/Executivo',
        required: true,
        tooltip: `Documento que define o objeto da obra, escopo, critérios de medição, prazo de execução e condições técnicas para a contratação.

Base Legal: Lei 14.133/2021, Art. 11.`,
      },
    ],
  },
  3: {
    title: 'FASE 3 – LICITAÇÃO / CONTRATAÇÃO',
    documents: [
      {
        type: 'CONTRATO' as DocumentType,
        label: 'Contrato Administrativo / Instrumento Contratual',
        required: true,
        tooltip: `Instrumento jurídico que formaliza a contratação, contendo valor, prazos, vigência, execução física, obrigações das partes e critérios de pagamento.

Base Legal: Lei 14.133/2021, Art. 117.`,
      },
      {
        type: 'DOTACAO' as DocumentType,
        label: 'Dotação / Reserva Orçamentária',
        required: true,
        tooltip: `Documento que comprova a existência de recursos orçamentários para execução da obra. Base para empenho, medição e pagamento.

Base Legal: Lei 14.133/2021, Art. 23.`,
      },
    ],
  },
  4: {
    title: 'FASE 4 – GOVERNANÇA E FISCALIZAÇÃO',
    documents: [
      {
        type: 'PORTARIA_GESTOR' as DocumentType,
        label: 'Portaria de Designação do Gestor e Fiscal',
        required: true,
        tooltip: `Documento que designa formalmente o gestor e o fiscal do contrato, condição indispensável para a fiscalização da obra.

Base Legal: Lei 14.133/2021, Art. 8º.`,
      },
      {
        type: 'PORTARIA_FISCAL' as DocumentType,
        label: 'ART / RRT (quando aplicável)',
        required: false,
        tooltip: `Anotação ou Registro de Responsabilidade Técnica que vincula o profissional responsável à obra ou serviço.

Base Legal: Lei 6.496/1977 (ART) e Resolução CREA.`,
      },
    ],
  },
}

export default function NovaObra() {
  const { profile } = useProfile()
  const router = useRouter()
  const currentProfile = profile || 'gestor'

  // Estado da obra
  const [workId, setWorkId] = useState<string | null>(null)
  const [obra, setObra] = useState<Partial<Work>>({
    nome: '',
    unidade: '',
    local: '',
    endereco: '',
    disciplinas: [],
    dataInicioPrevista: '',
    dataTerminoPrevista: '',
    tipoMedicao: 'parcial',
    latitude: undefined,
    longitude: undefined,
    fonteCoordenada: 'Manual',
    estruturaFinanceira: '',
    estruturaTecnica: '',
    status: 'rascunho',
  })

  // Estado dos documentos
  const [documents, setDocuments] = useState<Record<DocumentType, WorkDocument | null>>({
    DFD_DOD: null,
    ETP: null,
    RISCOS: null,
    DOTACAO: null,
    PORTARIA_GESTOR: null,
    PORTARIA_FISCAL: null,
    CONTRATO: null,
    TR_PROJETO: null,
  })

  // Estado do formulário de documento
  const [activeDocumentType, setActiveDocumentType] = useState<DocumentType | null>(null)
  const [documentForm, setDocumentForm] = useState({
    numero: '',
    issuedAt: '',
    issuer: '',
    version: '1.0',
    observacao: '',
  })

  // Estado das abas do repositório
  const [activeTab, setActiveTab] = useState<number>(1)

  // Estado para mostrar quais campos foram preenchidos automaticamente
  const [autoFilledFields, setAutoFilledFields] = useState<Set<string>>(new Set())

  // Modo Administrador (para desenvolvimento)
  const [adminMode, setAdminMode] = useState<boolean>(false)

  // Carregar obra existente se houver ID na URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const id = params.get('id')
      if (id) {
        const existingWork = getWork(id)
        if (existingWork) {
          setWorkId(id)
          setObra(existingWork)
          loadDocuments(id)
        }
      } else {
        // Nova obra - gerar ID
        setWorkId(`work-${Date.now()}`)
      }
    }
  }, [])

  const loadDocuments = (id: string) => {
    const docs = getDocumentsByWork(id)
    const docsMap: Record<DocumentType, WorkDocument | null> = {
      DFD_DOD: null,
      ETP: null,
      RISCOS: null,
      DOTACAO: null,
      PORTARIA_GESTOR: null,
      PORTARIA_FISCAL: null,
      CONTRATO: null,
      TR_PROJETO: null,
    }
    docs.forEach((doc) => {
      docsMap[doc.type] = doc
    })
    setDocuments(docsMap)
  }

  // Salvar rascunho
  const handleSaveDraft = () => {
    if (!workId || !obra.nome || !obra.unidade || !obra.local) {
      alert('Preencha pelo menos: Nome, Unidade e Local')
      return
    }

    const work: Work = {
      id: workId,
      nome: obra.nome!,
      unidade: obra.unidade!,
      local: obra.local!,
      endereco: obra.endereco,
      disciplinas: obra.disciplinas || [],
      dataInicioPrevista: obra.dataInicioPrevista,
      dataTerminoPrevista: obra.dataTerminoPrevista,
      tipoMedicao: obra.tipoMedicao || 'parcial',
      latitude: obra.latitude,
      longitude: obra.longitude,
      fonteCoordenada: obra.fonteCoordenada,
      dataRegistroCoordenada: obra.dataRegistroCoordenada,
      estruturaFinanceira: obra.estruturaFinanceira,
      estruturaTecnica: obra.estruturaTecnica,
      status: 'rascunho',
      createdAt: obra.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveWork(work)
    alert('Rascunho salvo com sucesso!')
  }

  // Upload de documento
  const handleDocumentUpload = async (type: DocumentType, file: File) => {
    if (!workId) {
      alert('Salve o rascunho da obra primeiro')
      return
    }

    const documentId = `doc-${Date.now()}-${type}`
    const document: WorkDocument = {
      id: documentId,
      workId: workId,
      type: type,
      arquivoUrl: URL.createObjectURL(file),
      fileName: file.name,
      version: documentForm.version,
      issuedAt: documentForm.issuedAt || new Date().toISOString(),
      issuer: documentForm.issuer,
      numero: documentForm.numero,
      observacao: documentForm.observacao,
      status: 'enviado',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveDocument(document)
    setDocuments({ ...documents, [type]: document })

    // PROCESSAMENTO AUTOMÁTICO DA PORTARIA
    if (type === 'PORTARIA_GESTOR' && file.type === 'application/pdf') {
      try {
        // Remove responsáveis existentes da obra (para evitar duplicação ao substituir portaria)
        deleteResponsaveisByWork(workId)
        
        // Extrai dados da portaria
        const portariaData = await extractPortariaData(file)
        
        // Cria responsáveis automaticamente a partir da portaria
        const responsaveisCriados: Responsavel[] = []

        if (portariaData?.responsaveis?.length) {
          for (const responsavelData of portariaData.responsaveis) {
            // Aceita apenas Fiscal e Gestor
            if (responsavelData.tipo !== 'fiscal' && responsavelData.tipo !== 'gestor') {
              continue
            }

            // Converte tipo para formato padronizado
            const tipoPadronizado = responsavelData.tipo === 'fiscal' ? 'FISCAL_CONTRATO' : 'GESTOR_CONTRATO'

            // Evita duplicação por tipo
            const jaExiste = responsaveisCriados.some(
              r => r.tipo === tipoPadronizado || r.tipo === responsavelData.tipo
            )

            if (jaExiste) {
              continue
            }

            const responsavel: Responsavel = {
              id: crypto.randomUUID(),
              workId: workId,
              nome: responsavelData.nome,
              cargo: responsavelData.cargo ?? '',
              tipo: tipoPadronizado,
              tipoDesignacao: responsavelData.tipo,
              matricula: responsavelData.matricula ?? '',
              orgao: portariaData.orgao ?? '',
              secretaria: portariaData.secretaria ?? '',
              numeroPortaria: portariaData.numeroPortaria || documentForm.numero,
              dataPortaria: portariaData.dataPortaria,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }

            // Persiste no storage
            saveResponsavel(responsavel)

            // Mantém controle local
            responsaveisCriados.push(responsavel)
          }
        }

        // ================================
        // Garantia de Fiscal e Gestor
        // ================================

        const temFiscal = responsaveisCriados.some(
          r => r.tipo === 'fiscal' || r.tipo === 'FISCAL_CONTRATO'
        )

        const temGestor = responsaveisCriados.some(
          r => r.tipo === 'gestor' || r.tipo === 'GESTOR_CONTRATO'
        )

        // Cria Fiscal padrão se não existir
        if (!temFiscal) {
          const fiscalPadrao: Responsavel = {
            id: crypto.randomUUID(),
            workId: workId,
            nome: 'Fiscal de Contrato',
            cargo: '',
            tipo: 'FISCAL_CONTRATO',
            tipoDesignacao: 'fiscal',
            matricula: '',
            orgao: portariaData?.orgao ?? '',
            secretaria: portariaData?.secretaria ?? '',
            numeroPortaria: portariaData?.numeroPortaria ?? '',
            dataPortaria: portariaData?.dataPortaria ?? undefined,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          saveResponsavel(fiscalPadrao)
          responsaveisCriados.push(fiscalPadrao)
        }

        // Cria Gestor padrão se não existir
        if (!temGestor) {
          const gestorPadrao: Responsavel = {
            id: crypto.randomUUID(),
            workId: workId,
            nome: 'Gestor de Contrato',
            cargo: '',
            tipo: 'GESTOR_CONTRATO',
            tipoDesignacao: 'gestor',
            matricula: '',
            orgao: portariaData?.orgao ?? '',
            secretaria: portariaData?.secretaria ?? '',
            numeroPortaria: portariaData?.numeroPortaria ?? '',
            dataPortaria: portariaData?.dataPortaria ?? undefined,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          saveResponsavel(gestorPadrao)
          responsaveisCriados.push(gestorPadrao)
        }

        // Mensagem de sucesso
        const nomesEncontrados = responsaveisCriados
          .filter(r => r.nome !== 'A definir')
          .map(r => `${r.tipo === 'fiscal' ? 'Fiscal' : 'Gestor'}: ${r.nome}`)
          .join('\n')
        
        const temDadosIncompletos = responsaveisCriados.some(r => r.nome === 'A definir')
        
        setTimeout(() => {
          if (temDadosIncompletos) {
            alert(
              `⚠️ Portaria processada, mas alguns dados não foram encontrados.\n\n` +
              `Responsáveis criados:\n${nomesEncontrados || 'Nenhum nome encontrado'}\n\n` +
              `Templates criados para preenchimento manual:\n` +
              `${responsaveisCriados.filter(r => r.nome === 'A definir').map(r => r.tipo === 'fiscal' ? 'Fiscal' : 'Gestor').join(', ')}\n\n` +
              `Acesse a aba Responsáveis para completar os dados.`
            )
          } else {
            alert(
              `✅ Portaria processada com sucesso!\n\n` +
              `Responsáveis criados automaticamente:\n${nomesEncontrados}\n\n` +
              `Acesse a aba Responsáveis para visualizar e editar os dados.`
            )
          }
        }, 500)
      } catch (error) {
        console.error('Erro ao processar portaria:', error)
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
        
        // Mesmo com erro, cria templates básicos
        try {
          const fiscal: Responsavel = {
            id: crypto.randomUUID(),
            workId: workId,
            nome: 'A definir',
            cargo: 'Fiscal de Contrato',
            tipo: 'fiscal',
            tipoDesignacao: 'fiscal',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          const gestor: Responsavel = {
            id: crypto.randomUUID(),
            workId: workId,
            nome: 'A definir',
            cargo: 'Gestor de Contrato',
            tipo: 'gestor',
            tipoDesignacao: 'gestor',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
          saveResponsavel(fiscal)
          saveResponsavel(gestor)
        } catch (e) {
          console.error('Erro ao criar templates:', e)
        }
        
        alert(
          `⚠️ Erro ao processar portaria automaticamente:\n\n${errorMessage}\n\n` +
          `Templates básicos foram criados. Os responsáveis podem ser preenchidos manualmente na aba Responsáveis.`
        )
      }
    }

    // EXTRAÇÃO AUTOMÁTICA: Preencher campos do formulário automaticamente
    const extractedData = extractDocumentData(type, file.name, {
      numero: documentForm.numero,
      issuedAt: documentForm.issuedAt,
      issuer: documentForm.issuer,
      version: documentForm.version,
      observacao: documentForm.observacao,
    })

    const mergedData = mergeExtractedData(obra, extractedData)

    const newAutoFilled = new Set<string>()
    if (extractedData.nome && !obra.nome) newAutoFilled.add('nome')
    if (extractedData.unidade && !obra.unidade) newAutoFilled.add('unidade')
    if (extractedData.local && !obra.local) newAutoFilled.add('local')
    if (extractedData.endereco && !obra.endereco) newAutoFilled.add('endereco')
    if (extractedData.dataInicio && !obra.dataInicioPrevista) newAutoFilled.add('dataInicioPrevista')
    if (extractedData.dataTermino && !obra.dataTerminoPrevista) newAutoFilled.add('dataTerminoPrevista')
    if (extractedData.tipoMedicao && !obra.tipoMedicao) newAutoFilled.add('tipoMedicao')
    if (extractedData.estruturaFinanceira && !obra.estruturaFinanceira) newAutoFilled.add('estruturaFinanceira')
    if (extractedData.estruturaTecnica && !obra.estruturaTecnica) newAutoFilled.add('estruturaTecnica')

    setObra(mergedData)
    setAutoFilledFields(new Set([...autoFilledFields, ...newAutoFilled]))

    if (newAutoFilled.size > 0) {
      const fieldLabels: Record<string, string> = {
        nome: 'Nome da Obra',
        unidade: 'Unidade',
        local: 'Local',
        endereco: 'Endereço',
        dataInicioPrevista: 'Data de Início',
        dataTerminoPrevista: 'Data de Término',
        tipoMedicao: 'Tipo de Medição',
        estruturaFinanceira: 'Estrutura Financeira',
        estruturaTecnica: 'Estrutura Técnica',
      }
      const filledLabels = Array.from(newAutoFilled).map((f) => fieldLabels[f] || f)
      setTimeout(() => {
        alert(
          `✅ Informações extraídas automaticamente do documento!\n\nCampos preenchidos:\n${filledLabels.map((l) => `• ${l}`).join('\n')}`
        )
      }, 500)
    }

    setActiveDocumentType(null)
    setDocumentForm({ numero: '', issuedAt: '', issuer: '', version: '1.0', observacao: '' })

    if (type === 'CONTRATO') {
      setTimeout(() => {
        setActiveDocumentType('CONTRATO')
      }, 100)
    }
  }

  // Salvar campos estruturados do documento
  const handleSaveDocumentFields = (type: DocumentType, fields: Record<string, any>) => {
    if (!workId || !documents[type]) return

    Object.entries(fields).forEach(([key, value]) => {
      if (value) {
        const field: WorkDocumentField = {
          id: `field-${Date.now()}-${key}`,
          workId: workId,
          documentId: documents[type]!.id,
          key: `${type.toLowerCase()}.${key}`,
          value: value,
          source: 'manual',
          createdAt: new Date().toISOString(),
        }
        saveDocumentField(field)
      }
    })

    if (type === 'CONTRATO') {
      const updatedObra = { ...obra }
      if (fields.startDate && !obra.dataInicioPrevista) {
        updatedObra.dataInicioPrevista = fields.startDate
      }
      if (fields.endDate && !obra.dataTerminoPrevista) {
        updatedObra.dataTerminoPrevista = fields.endDate
      }
      if (
        updatedObra.dataInicioPrevista !== obra.dataInicioPrevista ||
        updatedObra.dataTerminoPrevista !== obra.dataTerminoPrevista
      ) {
        setObra(updatedObra)
      }
    }
  }

  // Validar documento
  const handleValidateDocument = (type: DocumentType) => {
    if (!documents[type]) return
    const doc = { ...documents[type]!, status: 'validado' as DocumentStatus }
    saveDocument(doc)
    setDocuments({ ...documents, [type]: doc })
  }

  // Rejeitar documento
  const handleRejectDocument = (type: DocumentType) => {
    if (!documents[type]) return
    const doc = { ...documents[type]!, status: 'rejeitado' as DocumentStatus }
    saveDocument(doc)
    setDocuments({ ...documents, [type]: doc })
  }

  // Verificar se pode consolidar (apenas 3 documentos obrigatórios)
  const canConsolidate = () => {
    // Modo admin: permite consolidar sem validações
    if (adminMode) return true
    
    const requiredDocs: DocumentType[] = ['CONTRATO', 'PORTARIA_GESTOR', 'DOTACAO']
    return requiredDocs.every((type) => {
      const doc = documents[type]
      return doc && doc.status === 'validado'
    })
  }

  // Preencher automaticamente com dados de exemplo (Modo Admin)
  const handleAdminFill = () => {
    if (!workId) {
      alert('Aguarde o ID da obra ser gerado...')
      return
    }

    // Preencher dados da obra
    const hoje = new Date()
    const dataInicio = new Date(hoje.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 dias
    const dataTermino = new Date(hoje.getTime() + 180 * 24 * 60 * 60 * 1000) // 180 dias

    setObra({
      nome: 'Obra Bairro Post Lução Caetano',
      unidade: 'Secretaria de Obras e Infraestrutura',
      local: 'Bairro Post Lução Caetano',
      endereco: 'Rua Principal, S/N, Bairro Post Lução Caetano, Cidade - Estado',
      disciplinas: ['civil', 'eletrica'],
      dataInicioPrevista: dataInicio.toISOString().split('T')[0],
      dataTerminoPrevista: dataTermino.toISOString().split('T')[0],
      tipoMedicao: 'parcial',
      latitude: -10.797200,
      longitude: -39.271800,
      fonteCoordenada: 'Manual',
      estruturaFinanceira: 'Dotação Orçamentária 2024 - Programa de Infraestrutura Urbana',
      estruturaTecnica: 'Obra de infraestrutura urbana com pavimentação e instalação de rede elétrica.',
      status: 'rascunho',
    })

    // Criar documentos mock validados automaticamente
    const mockDocuments: Record<DocumentType, WorkDocument> = {
      DFD_DOD: {
        id: `doc-${Date.now()}-DFD_DOD`,
        workId: workId,
        type: 'DFD_DOD',
        arquivoUrl: '#',
        fileName: 'DOD_Obra_Bairro_Post_Lucao_Caetano.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'DOD-001/2024',
        observacao: 'Documento de Oficialização da Demanda',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      ETP: {
        id: `doc-${Date.now()}-ETP`,
        workId: workId,
        type: 'ETP',
        arquivoUrl: '#',
        fileName: 'ETP_Obra_Bairro_Post_Lucao_Caetano.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'ETP-001/2024',
        observacao: 'Estudo Técnico Preliminar',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      RISCOS: {
        id: `doc-${Date.now()}-RISCOS`,
        workId: workId,
        type: 'RISCOS',
        arquivoUrl: '#',
        fileName: 'Analise_Riscos_Obra_Bairro_Post_Lucao_Caetano.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'RISCO-001/2024',
        observacao: 'Análise de Riscos da Contratação',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      DOTACAO: {
        id: `doc-${Date.now()}-DOTACAO`,
        workId: workId,
        type: 'DOTACAO',
        arquivoUrl: '#',
        fileName: 'Dotacao_Orcamentaria_2024.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Planejamento',
        numero: 'DOT-001/2024',
        observacao: 'Dotação Orçamentária 2024',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      PORTARIA_GESTOR: {
        id: `doc-${Date.now()}-PORTARIA_GESTOR`,
        workId: workId,
        type: 'PORTARIA_GESTOR',
        arquivoUrl: '#',
        fileName: 'Portaria_Designacao_Gestor_Fiscal.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'PORT-001/2024',
        observacao: 'Portaria de Designação do Gestor e Fiscal',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      PORTARIA_FISCAL: {
        id: `doc-${Date.now()}-PORTARIA_FISCAL`,
        workId: workId,
        type: 'PORTARIA_FISCAL',
        arquivoUrl: '#',
        fileName: 'ART_RRT_Responsavel_Tecnico.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'CREA',
        numero: 'ART-001/2024',
        observacao: 'Anotação de Responsabilidade Técnica',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      CONTRATO: {
        id: `doc-${Date.now()}-CONTRATO`,
        workId: workId,
        type: 'CONTRATO',
        arquivoUrl: '#',
        fileName: 'Contrato_Administrativo_001_2024.pdf',
        version: '1.0',
        issuedAt: dataInicio.toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'CT-001/2024',
        observacao: 'Contrato Administrativo',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      TR_PROJETO: {
        id: `doc-${Date.now()}-TR_PROJETO`,
        workId: workId,
        type: 'TR_PROJETO',
        arquivoUrl: '#',
        fileName: 'Termo_Referencia_Projeto_Executivo.pdf',
        version: '1.0',
        issuedAt: new Date().toISOString(),
        issuer: 'Secretaria de Obras',
        numero: 'TR-001/2024',
        observacao: 'Termo de Referência e Projeto Executivo',
        status: 'validado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }

    // Salvar todos os documentos
    Object.values(mockDocuments).forEach((doc) => {
      saveDocument(doc)
    })

    // Salvar campos estruturados do contrato
    const contractFields: WorkDocumentField[] = [
      {
        id: `field-${Date.now()}-startDate`,
        workId: workId,
        documentId: mockDocuments.CONTRATO.id,
        key: 'contract.startDate',
        value: dataInicio.toISOString().split('T')[0],
        source: 'manual',
        createdAt: new Date().toISOString(),
      },
      {
        id: `field-${Date.now()}-endDate`,
        workId: workId,
        documentId: mockDocuments.CONTRATO.id,
        key: 'contract.endDate',
        value: dataTermino.toISOString().split('T')[0],
        source: 'manual',
        createdAt: new Date().toISOString(),
      },
      {
        id: `field-${Date.now()}-number`,
        workId: workId,
        documentId: mockDocuments.CONTRATO.id,
        key: 'contract.number',
        value: 'CT-001/2024',
        source: 'manual',
        createdAt: new Date().toISOString(),
      },
      {
        id: `field-${Date.now()}-value`,
        workId: workId,
        documentId: mockDocuments.CONTRATO.id,
        key: 'contract.value',
        value: 1500000.00,
        source: 'manual',
        createdAt: new Date().toISOString(),
      },
    ]

    contractFields.forEach((field) => {
      saveDocumentField(field)
    })

    // Atualizar estado
    setDocuments(mockDocuments)
    setAutoFilledFields(new Set(['nome', 'unidade', 'local', 'endereco', 'dataInicioPrevista', 'dataTerminoPrevista', 'tipoMedicao', 'estruturaFinanceira', 'estruturaTecnica']))
    setAdminMode(true)

    alert('✅ Modo Admin Ativado!\n\nTodos os campos foram preenchidos automaticamente com dados de exemplo.\nTodos os documentos foram criados e validados.\nVocê pode consolidar a obra imediatamente!')
  }

  // Consolidar obra
  const handleConsolidate = () => {
    if (!workId) {
      alert('Erro: ID da obra não encontrado.')
      return
    }

    // Se não está em modo admin e não pode consolidar, oferecer ativar modo admin
    if (!adminMode && !canConsolidate()) {
      const activateAdmin = confirm(
        '⚠️ Requisitos não preenchidos!\n\n' +
        'Para consolidar normalmente, é necessário:\n' +
        '• Contrato Administrativo validado\n' +
        '• Portaria de Designação validada\n' +
        '• Dotação Orçamentária validada\n\n' +
        '🔧 Deseja ativar o Modo Admin para consolidar automaticamente?\n' +
        '(Isso preencherá todos os campos e documentos automaticamente)'
      )
      
      if (activateAdmin) {
        handleAdminFill()
        // Aguardar um pouco para o estado atualizar e então consolidar
        setTimeout(() => {
          handleConsolidate()
        }, 1000)
        return
      } else {
        return
      }
    }

    // Modo Admin: permite consolidar mesmo sem validações
    if (adminMode) {
      // Garantir que a obra está salva primeiro
      const workToSave: Work = {
        id: workId,
        nome: obra.nome || 'Obra (Modo Admin)',
        unidade: obra.unidade || 'Unidade Administrativa',
        local: obra.local || 'Local da Obra',
        endereco: obra.endereco,
        disciplinas: obra.disciplinas || [],
        dataInicioPrevista: obra.dataInicioPrevista,
        dataTerminoPrevista: obra.dataTerminoPrevista,
        tipoMedicao: obra.tipoMedicao || 'parcial',
        latitude: obra.latitude,
        longitude: obra.longitude,
        fonteCoordenada: obra.fonteCoordenada || 'Manual',
        dataRegistroCoordenada: obra.dataRegistroCoordenada,
        estruturaFinanceira: obra.estruturaFinanceira,
        estruturaTecnica: obra.estruturaTecnica,
        status: 'consolidada',
        createdAt: obra.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      
      saveWork(workToSave)
      
      // Redirecionar imediatamente
      router.push('/obras/consolidadas')
      return
    }

    // Verificar se a obra existe, se não, criar
    let work = getWork(workId)
    if (!work) {
      // Criar obra se não existir
      work = {
        id: workId,
        nome: obra.nome!,
        unidade: obra.unidade!,
        local: obra.local!,
        endereco: obra.endereco,
        disciplinas: obra.disciplinas || [],
        dataInicioPrevista: obra.dataInicioPrevista,
        dataTerminoPrevista: obra.dataTerminoPrevista,
        tipoMedicao: obra.tipoMedicao || 'parcial',
        latitude: obra.latitude,
        longitude: obra.longitude,
        fonteCoordenada: obra.fonteCoordenada || 'Manual',
        dataRegistroCoordenada: obra.dataRegistroCoordenada,
        estruturaFinanceira: obra.estruturaFinanceira,
        estruturaTecnica: obra.estruturaTecnica,
        status: 'rascunho',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      saveWork(work)
    }

    const updatedWork: Work = {
      ...work,
      status: 'consolidada',
      updatedAt: new Date().toISOString(),
    }
    saveWork(updatedWork)
    
    // Redirecionar para a página de Obras Consolidadas
    router.push('/obras/consolidadas')
  }

  if (currentProfile !== 'gestor') {
  return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <MenuGestor />
    <main
      style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Acesso Restrito</h1>
            <p style={{ color: '#94a3b8' }}>Apenas gestores podem criar novas obras.</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <MenuGestor />

    <main
      style={{
          flex: 1,
        padding: '32px',
        background: 'linear-gradient(135deg, #020617, #0f172a)',
        color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
          overflowY: 'auto',
      }}
    >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>
        Nova Obra
      </h1>
              <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
                Cadastro inicial da obra - Lei 14.133/2021
              </p>
            </div>
            <button
              onClick={handleAdminFill}
              style={{
                padding: '12px 24px',
                backgroundColor: adminMode ? '#22c55e' : '#f59e0b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
              }}
              title="Preencher automaticamente todos os campos com dados de exemplo (Modo Desenvolvimento)"
            >
              {adminMode ? '✅ Modo Admin Ativo' : '🔧 Modo Admin'}
            </button>
          </div>
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#cbd5e1',
              display: 'inline-block',
            }}
          >
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 8º, Art. 11, Art. 117
          </div>
          {adminMode && (
            <div
              style={{
                marginTop: '12px',
                padding: '12px',
                backgroundColor: '#22c55e',
                border: '1px solid #16a34a',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>✅</span>
              <span>
                <strong>Modo Administrador Ativo:</strong> Todos os campos foram preenchidos automaticamente. 
                Você pode consolidar a obra imediatamente sem validações obrigatórias.
              </span>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Seção Esquerda: FICHA CADASTRAL - DADOS MESTRE */}
          <div>
            <div
              style={{
                backgroundColor: '#020617',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '24px',
                marginBottom: '24px',
              }}
            >
              <h2 style={{ fontSize: '20px', marginBottom: '8px', fontWeight: 'bold' }}>
                FICHA CADASTRAL – DADOS MESTRE DA OBRA
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>
                Preencha os dados básicos da obra. Campos marcados com * são obrigatórios.
              </p>

              {/* Nome da Obra */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Nome da Obra *
                  {autoFilledFields.has('nome') && (
                    <span
                      style={{
                        padding: '2px 6px',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                      }}
                      title="Preenchido automaticamente"
                    >
                      ✨ Auto
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={obra.nome || ''}
                  onChange={(e) => {
                    setObra({ ...obra, nome: e.target.value })
                    setAutoFilledFields(new Set([...autoFilledFields].filter((f) => f !== 'nome')))
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: autoFilledFields.has('nome') ? '1px solid #22c55e' : '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                  placeholder="Ex: Obra Bairro Post Lução Caetano"
                />
              </div>

              {/* Unidade / Órgão / Secretaria */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Unidade / Órgão / Secretaria *
                  {autoFilledFields.has('unidade') && (
                    <span
                      style={{
                        padding: '2px 6px',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                      }}
                    >
                      ✨ Auto
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={obra.unidade || ''}
                  onChange={(e) => {
                    setObra({ ...obra, unidade: e.target.value })
                    setAutoFilledFields(new Set([...autoFilledFields].filter((f) => f !== 'unidade')))
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: autoFilledFields.has('unidade') ? '1px solid #22c55e' : '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                  placeholder="Ex: Secretaria de Obras"
                />
              </div>

              {/* Tipo de Engenharia */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'block',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '8px',
                  }}
                >
                  Tipo de Engenharia *
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(['civil', 'eletrica', 'mecanica', 'hidraulica', 'telecom', 'outras'] as Discipline[]).map(
                    (disc) => (
                      <label
                        key={disc}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          backgroundColor: obra.disciplinas?.includes(disc) ? '#1e3a8a' : '#0f172a',
                          border: obra.disciplinas?.includes(disc) ? '1px solid #3b82f6' : '1px solid #334155',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={obra.disciplinas?.includes(disc) || false}
                          onChange={(e) => {
                            const current = obra.disciplinas || []
                            if (e.target.checked) {
                              setObra({ ...obra, disciplinas: [...current, disc] })
                            } else {
                              setObra({
                                ...obra,
                                disciplinas: current.filter((d) => d !== disc),
                              })
                            }
                          }}
                        />
                        {disc.charAt(0).toUpperCase() + disc.slice(1)}
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* Datas */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#94a3b8',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Data Prevista de Início *
                    {autoFilledFields.has('dataInicioPrevista') && (
                      <span
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#22c55e',
                          color: '#ffffff',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                        }}
                      >
                        ✨ Auto
                      </span>
                    )}
                  </label>
                  <input
                    type="date"
                    value={obra.dataInicioPrevista || ''}
                    onChange={(e) => {
                      setObra({ ...obra, dataInicioPrevista: e.target.value })
                      setAutoFilledFields(
                        new Set([...autoFilledFields].filter((f) => f !== 'dataInicioPrevista'))
                      )
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#0f172a',
                      border: autoFilledFields.has('dataInicioPrevista')
                        ? '1px solid #22c55e'
                        : '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#94a3b8',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Data Prevista de Término *
                    {autoFilledFields.has('dataTerminoPrevista') && (
                      <span
                        style={{
                          padding: '2px 6px',
                          backgroundColor: '#22c55e',
                          color: '#ffffff',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                        }}
                      >
                        ✨ Auto
                      </span>
                    )}
                  </label>
                  <input
                    type="date"
                    value={obra.dataTerminoPrevista || ''}
                    onChange={(e) => {
                      setObra({ ...obra, dataTerminoPrevista: e.target.value })
                      setAutoFilledFields(
                        new Set([...autoFilledFields].filter((f) => f !== 'dataTerminoPrevista'))
                      )
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#0f172a',
                      border: autoFilledFields.has('dataTerminoPrevista')
                        ? '1px solid #22c55e'
                        : '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              {/* Tipo de Medição */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'block',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '8px',
                  }}
                >
                  Tipo de Medição *
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      backgroundColor: obra.tipoMedicao === 'unica' ? '#1e3a8a' : '#0f172a',
                      border: obra.tipoMedicao === 'unica' ? '2px solid #3b82f6' : '1px solid #334155',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      checked={obra.tipoMedicao === 'unica'}
                      onChange={() => setObra({ ...obra, tipoMedicao: 'unica' })}
                    />
                    <div>
                      <div style={{ fontWeight: 'bold' }}>Medição Única (100%)</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Pagamento apenas na conclusão total
                      </div>
                    </div>
                  </label>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      backgroundColor: obra.tipoMedicao === 'parcial' ? '#1e3a8a' : '#0f172a',
                      border: obra.tipoMedicao === 'parcial' ? '2px solid #3b82f6' : '1px solid #334155',
                      borderRadius: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      checked={obra.tipoMedicao === 'parcial'}
                      onChange={() => setObra({ ...obra, tipoMedicao: 'parcial' })}
                    />
                    <div>
                      <div style={{ fontWeight: 'bold' }}>Medição Parcial / Faseada</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        Pagamentos múltiplos por avanço físico
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Endereço */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Endereço Administrativo da Obra
                  {autoFilledFields.has('endereco') && (
                    <span
                      style={{
                        padding: '2px 6px',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                      }}
                    >
                      ✨ Auto
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={obra.endereco || ''}
                  onChange={(e) => {
                    setObra({ ...obra, endereco: e.target.value })
                    setAutoFilledFields(new Set([...autoFilledFields].filter((f) => f !== 'endereco')))
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: autoFilledFields.has('endereco') ? '1px solid #22c55e' : '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                  placeholder="Rua, Número, Bairro, Cidade, CEP"
                />
              </div>

              {/* Coordenadas (Opcional) */}
              <div style={{ marginBottom: '20px' }}>
                <label
                  style={{
                    display: 'block',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '8px',
                  }}
                >
                  Coordenadas Geográficas (Opcional)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <input
                    type="number"
                    step="any"
                    value={obra.latitude || ''}
                    onChange={(e) =>
                      setObra({
                        ...obra,
                        latitude: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                    placeholder="Latitude"
                  />
                  <input
                    type="number"
                    step="any"
                    value={obra.longitude || ''}
                    onChange={(e) =>
                      setObra({
                        ...obra,
                        longitude: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                    placeholder="Longitude"
                  />
                </div>
              </div>

              {/* Observações */}
              <div style={{ marginBottom: '24px' }}>
                <label
                  style={{
                    display: 'block',
                    color: '#94a3b8',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Observações Iniciais do Gestor
                </label>
                <textarea
                  value={obra.estruturaTecnica || ''}
                  onChange={(e) => setObra({ ...obra, estruturaTecnica: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                  placeholder="Observações relevantes sobre a obra..."
                />
              </div>

              {/* Botões */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleSaveDraft}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    backgroundColor: '#334155',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '14px',
                  }}
                >
                  Salvar Rascunho
                </button>
                <button
                  onClick={handleConsolidate}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    backgroundColor: (adminMode || canConsolidate()) ? (adminMode ? '#f59e0b' : '#22c55e') : '#f59e0b',
                    color: '#ffffff',
                    border: adminMode ? '2px solid #fbbf24' : (!canConsolidate() ? '2px solid #fbbf24' : 'none'),
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    opacity: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                  title={!adminMode && !canConsolidate() ? 'Clique para ativar Modo Admin e consolidar automaticamente' : ''}
                >
                  {(!adminMode && !canConsolidate()) && '🔧 '}
                  {adminMode && '🔧 '}
                  Consolidar Obra do Gestor
                  {(!adminMode && !canConsolidate()) && ' (Ativar Admin)'}
                  {adminMode && ' (Admin)'}
                </button>
              </div>

              {/* Indicador de documentos obrigatórios */}
              {!adminMode && !canConsolidate() && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '12px',
                    backgroundColor: '#78350f',
                    border: '1px solid #f59e0b',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#fcd34d',
                  }}
                >
                  <strong>⚠️ Para consolidar:</strong> Anexe e valide: Contrato, Portaria e Dotação
                  <br />
                  <span style={{ fontSize: '11px', marginTop: '4px', display: 'block' }}>
                    💡 Ou use o botão "Modo Admin" para preencher automaticamente
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Seção Direita: REPOSITÓRIO OFICIAL DO GESTOR */}
          <div>
            <div
        style={{
          backgroundColor: '#020617',
          border: '1px solid #1e293b',
          borderRadius: '8px',
          padding: '24px',
              }}
            >
              <h2 style={{ fontSize: '20px', marginBottom: '8px', fontWeight: 'bold' }}>
                REPOSITÓRIO OFICIAL DO GESTOR
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '24px' }}>
                Documentação organizada por fases conforme Lei 14.133/2021
              </p>

              {/* Tabs das Fases */}
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '24px',
                  borderBottom: '1px solid #1e293b',
                  flexWrap: 'wrap',
                }}
              >
                {Object.entries(DOCUMENT_PHASES).map(([phaseNum, phase]) => (
                  <button
                    key={phaseNum}
                    onClick={() => setActiveTab(parseInt(phaseNum))}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: activeTab === parseInt(phaseNum) ? '#1e3a8a' : 'transparent',
                      border: 'none',
                      borderBottom:
                        activeTab === parseInt(phaseNum) ? '2px solid #3b82f6' : '2px solid transparent',
                      color: activeTab === parseInt(phaseNum) ? '#ffffff' : '#94a3b8',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: activeTab === parseInt(phaseNum) ? 'bold' : 'normal',
                    }}
                  >
                    Fase {phaseNum}
                  </button>
                ))}
              </div>

              {/* Conteúdo da Fase Ativa */}
              <div>
                <h3
                  style={{
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginBottom: '16px',
                    color: '#ffffff',
                  }}
                >
                  {DOCUMENT_PHASES[activeTab as keyof typeof DOCUMENT_PHASES].title}
                </h3>

                {DOCUMENT_PHASES[activeTab as keyof typeof DOCUMENT_PHASES].documents.map((docInfo) => {
                  const doc = documents[docInfo.type]
                  return (
                    <div
                      key={docInfo.type}
                      style={{
                        marginBottom: '20px',
                        padding: '16px',
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '6px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                          <Tooltip content={docInfo.tooltip}>
                            <span style={{ fontWeight: 'bold', fontSize: '14px', cursor: 'help' }}>
                              {docInfo.label}
                            </span>
                          </Tooltip>
                          {docInfo.required && (
                            <span
                              style={{
                                padding: '2px 6px',
                                backgroundColor: '#dc2626',
                                color: '#ffffff',
                                borderRadius: '4px',
                                fontSize: '10px',
                                fontWeight: 'bold',
                              }}
                            >
                              Obrigatório
                            </span>
                          )}
                          {!docInfo.required && (
                            <span
                              style={{
                                padding: '2px 6px',
                                backgroundColor: '#64748b',
                                color: '#ffffff',
                                borderRadius: '4px',
                                fontSize: '10px',
                                fontWeight: 'bold',
                              }}
                            >
                              Recomendado
                            </span>
                          )}
                        </div>
                        {doc && (
                          <span
                            style={{
                              padding: '4px 8px',
                              backgroundColor:
                                doc.status === 'validado'
                                  ? '#22c55e'
                                  : doc.status === 'rejeitado'
                                  ? '#dc2626'
                                  : '#f59e0b',
                              color: '#ffffff',
                              borderRadius: '4px',
                              fontSize: '10px',
                              fontWeight: 'bold',
                            }}
                          >
                            {doc.status === 'validado'
                              ? '✓ Validado'
                              : doc.status === 'rejeitado'
                              ? '✗ Rejeitado'
                              : '⏳ Enviado'}
                          </span>
                        )}
                      </div>

                      {doc ? (
                        <div>
                          <div
                            style={{
                              padding: '12px',
                              backgroundColor: '#020617',
                              border: '1px solid #334155',
                              borderRadius: '6px',
                              marginBottom: '12px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '8px',
                              }}
                            >
                              <div>
                                <div style={{ color: '#ffffff', fontWeight: 'bold', marginBottom: '4px' }}>
                                  {doc.fileName}
                                </div>
                                {doc.numero && (
                                  <div style={{ color: '#94a3b8', fontSize: '12px' }}>Nº {doc.numero}</div>
                                )}
                                <div style={{ color: '#94a3b8', fontSize: '11px', marginTop: '4px' }}>
                                  Versão: {doc.version} | Enviado em:{' '}
                                  {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: '8px' }}>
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
                                {doc.status !== 'validado' && (
                                  <button
                                    onClick={() => handleValidateDocument(docInfo.type)}
                                    style={{
                                      padding: '6px 12px',
                                      backgroundColor: '#22c55e',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '12px',
                                    }}
                                  >
                                    Validar
                                  </button>
                                )}
                                {doc.status !== 'rejeitado' && (
                                  <button
                                    onClick={() => handleRejectDocument(docInfo.type)}
                                    style={{
                                      padding: '6px 12px',
                                      backgroundColor: '#dc2626',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '12px',
                                    }}
                                  >
                                    Rejeitar
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Formulário de campos estruturados para CONTRATO */}
                          {docInfo.type === 'CONTRATO' && (
                            <ContractFieldsForm
                              workId={workId!}
                              documentId={doc.id}
                              onSave={(fields) => handleSaveDocumentFields('CONTRATO', fields)}
                            />
                          )}
                        </div>
                      ) : (
                        <div
                          style={{
                            border: '2px dashed #334155',
                            borderRadius: '6px',
                            padding: '24px',
                            textAlign: 'center',
                          }}
                        >
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                setActiveDocumentType(docInfo.type)
                                handleDocumentUpload(docInfo.type, file)
                              }
                            }}
                            style={{ display: 'none' }}
                            id={`upload-${docInfo.type}`}
                          />
                          <label
                            htmlFor={`upload-${docInfo.type}`}
                            style={{
                              display: 'inline-block',
                              padding: '12px 24px',
                              backgroundColor: '#3b82f6',
                              color: '#ffffff',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 'bold',
                              fontSize: '14px',
                            }}
                          >
                            Carregar Documento
                          </label>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              <p
                style={{
                  marginTop: '24px',
                  fontSize: '11px',
                  color: '#64748b',
                  fontStyle: 'italic',
                }}
              >
                *A IA processa cada documento para preencher o sistema automaticamente. Garanta que os
                arquivos sejam legíveis (PDF pesquisável preferencialmente).
              </p>
            </div>
          </div>
        </div>
    </main>
    </div>
  )
}

// Componente para formulário de campos do contrato
function ContractFieldsForm({
  workId,
  documentId,
  onSave,
}: {
  workId: string
  documentId: string
  onSave: (fields: Record<string, any>) => void
}) {
  const [fields, setFields] = useState<{
    startDate: string
    endDate: string
    number: string
    value: string
  }>({
    startDate: '',
    endDate: '',
    number: '',
    value: '',
  })

  return (
    <div
      style={{
        marginTop: '12px',
        padding: '16px',
        backgroundColor: '#1e293b',
        borderRadius: '6px',
        border: '1px solid #3b82f6',
      }}
    >
      <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', color: '#ffffff' }}>
        Campos do Contrato (Fonte Única)
      </h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
            Data Início (contract.startDate)
          </label>
          <input
            type="date"
            value={fields.startDate}
            onChange={(e) => setFields({ ...fields, startDate: e.target.value })}
            style={{
              width: '100%',
              padding: '6px 10px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '4px',
              color: '#ffffff',
              fontSize: '12px',
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
            Data Término (contract.endDate)
          </label>
          <input
            type="date"
            value={fields.endDate}
            onChange={(e) => setFields({ ...fields, endDate: e.target.value })}
            style={{
              width: '100%',
              padding: '6px 10px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '4px',
              color: '#ffffff',
              fontSize: '12px',
            }}
          />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
            Número do Contrato (contract.number)
          </label>
          <input
            type="text"
            value={fields.number}
            onChange={(e) => setFields({ ...fields, number: e.target.value })}
            style={{
              width: '100%',
              padding: '6px 10px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '4px',
              color: '#ffffff',
              fontSize: '12px',
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
            Valor (contract.value) - Opcional
          </label>
          <input
            type="number"
            step="0.01"
            value={fields.value}
            onChange={(e) => setFields({ ...fields, value: e.target.value })}
            style={{
              width: '100%',
              padding: '6px 10px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '4px',
              color: '#ffffff',
              fontSize: '12px',
            }}
            placeholder="R$ 0,00"
          />
        </div>
      </div>
      <button
        onClick={() => {
          onSave({
            startDate: fields.startDate,
            endDate: fields.endDate,
            number: fields.number,
            value: fields.value ? parseFloat(fields.value) : undefined,
          })
          alert('Campos do contrato salvos como fonte única!')
        }}
        style={{
          padding: '8px 16px',
          backgroundColor: '#22c55e',
          color: '#ffffff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 'bold',
        }}
      >
        Salvar Campos Estruturados
      </button>
    </div>
  )
}
