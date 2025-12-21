// Serviço de persistência usando localStorage (estruturado para migrar para banco depois)

import { Work, WorkDocument, WorkDocumentField, WorkFacts, DiarioObra, Medicao, Responsavel, NormaRegulamentadora, NaoConformidade, EMR, ModeloInspecao, Checklist, Aditivo } from './types'

const STORAGE_KEYS = {
  WORKS: 'sigef-works',
  DOCUMENTS: 'sigef-documents',
  FIELDS: 'sigef-document-fields',
  DIARIOS: 'sigef-diarios-obra',
  MEDICOES: 'sigef-medicoes',
  RESPONSAVEIS: 'sigef-responsaveis',
  NORMAS_REGULAMENTADORAS: 'sigef-normas-regulamentadoras',
  NAO_CONFORMIDADES: 'sigef-nao-conformidades',
  EMRS: 'sigef-emrs',
  MODELOS_INSPECAO: 'sigef-modelos-inspecao',
  CHECKLISTS: 'sigef-checklists',
  ADITIVOS: 'sigef-aditivos',
}

// ===== WORKS =====
export function saveWork(work: Work): void {
  if (typeof window === 'undefined') return

  try {
    const works = getAllWorks()
    const index = works.findIndex((w) => w.id === work.id)
    if (index >= 0) {
      works[index] = { ...work, updatedAt: new Date().toISOString() }
    } else {
      works.push(work)
    }
    localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(works))
  } catch (error) {
    console.error('Erro ao salvar obra:', error)
  }
}

export function getWork(workId: string): Work | null {
  if (typeof window === 'undefined') return null

  try {
    const works = getAllWorks()
    return works.find((w) => w.id === workId) || null
  } catch (error) {
    console.error('Erro ao buscar obra:', error)
    return null
  }
}

export function getAllWorks(): Work[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.WORKS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar obras:', error)
    return []
  }
}

export function deleteWork(workId: string): void {
  if (typeof window === 'undefined') return

  try {
    const works = getAllWorks()
    const filtered = works.filter((w) => w.id !== workId)
    localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(filtered))
    
    // Também deletar documentos e diários relacionados
    const documents = getAllDocuments()
    const documentsFiltered = documents.filter((d) => d.workId !== workId)
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documentsFiltered))
    
    const fields = getAllDocumentFields()
    const fieldsFiltered = fields.filter((f) => f.workId !== workId)
    localStorage.setItem(STORAGE_KEYS.FIELDS, JSON.stringify(fieldsFiltered))
    
    const diarios = getAllDiariosObra()
    const diariosFiltered = diarios.filter((d) => d.workId !== workId)
    localStorage.setItem(STORAGE_KEYS.DIARIOS, JSON.stringify(diariosFiltered))
  } catch (error) {
    console.error('Erro ao deletar obra:', error)
  }
}

/**
 * Verifica se uma obra pode ser deletada definitivamente ou apenas arquivada
 */
export function canDeleteWork(workId: string): boolean {
  if (typeof window === 'undefined') return false

  try {
    const work = getWork(workId)
    if (!work) return false

    // Se está em rascunho ou não consolidada, pode deletar
    if (work.status === 'rascunho' || work.status === 'em-validacao') {
      return true
    }

    // Se está consolidada, verificar se tem dados importantes
    if (work.status === 'consolidada') {
      const documents = getDocumentsByWork(workId)
      const diarios = getDiariosByWork(workId)
      
      // Se tem documentos validados ou diários, não pode deletar
      const hasValidatedDocs = documents.some((d) => d.status === 'validado')
      const hasDiarios = diarios.length > 0
      
      return !hasValidatedDocs && !hasDiarios
    }

    return false
  } catch (error) {
    console.error('Erro ao verificar se pode deletar obra:', error)
    return false
  }
}

/**
 * Arquivar obra (mudar status para inativa/arquivada sem deletar)
 */
export function archiveWork(workId: string): void {
  if (typeof window === 'undefined') return

  try {
    const work = getWork(workId)
    if (!work) return

    const updatedWork: Work = {
      ...work,
      status: 'arquivada',
      updatedAt: new Date().toISOString(),
    }

    saveWork(updatedWork)
  } catch (error) {
    console.error('Erro ao arquivar obra:', error)
  }
}

// ===== DOCUMENTS =====
export function saveDocument(document: WorkDocument): void {
  if (typeof window === 'undefined') return

  try {
    const documents = getAllDocuments()
    const index = documents.findIndex((d) => d.id === document.id)
    if (index >= 0) {
      documents[index] = { ...document, updatedAt: new Date().toISOString() }
    } else {
      documents.push(document)
    }
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(documents))
  } catch (error) {
    console.error('Erro ao salvar documento:', error)
  }
}

export function getDocument(documentId: string): WorkDocument | null {
  if (typeof window === 'undefined') return null

  try {
    const documents = getAllDocuments()
    return documents.find((d) => d.id === documentId) || null
  } catch (error) {
    console.error('Erro ao buscar documento:', error)
    return null
  }
}

export function getDocumentsByWork(workId: string): WorkDocument[] {
  if (typeof window === 'undefined') return []

  try {
    const documents = getAllDocuments()
    return documents.filter((d) => d.workId === workId)
  } catch (error) {
    console.error('Erro ao buscar documentos da obra:', error)
    return []
  }
}

export function getAllDocuments(): WorkDocument[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar documentos:', error)
    return []
  }
}

// ===== DOCUMENT FIELDS =====
export function saveDocumentField(field: WorkDocumentField): void {
  if (typeof window === 'undefined') return

  try {
    const fields = getAllDocumentFields()
    const index = fields.findIndex(
      (f) => f.workId === field.workId && f.documentId === field.documentId && f.key === field.key
    )
    if (index >= 0) {
      fields[index] = field
    } else {
      fields.push(field)
    }
    localStorage.setItem(STORAGE_KEYS.FIELDS, JSON.stringify(fields))
  } catch (error) {
    console.error('Erro ao salvar campo do documento:', error)
  }
}

export function getDocumentFields(workId: string, documentId?: string): WorkDocumentField[] {
  if (typeof window === 'undefined') return []

  try {
    const fields = getAllDocumentFields()
    let filtered = fields.filter((f) => f.workId === workId)
    if (documentId) {
      filtered = filtered.filter((f) => f.documentId === documentId)
    }
    return filtered
  } catch (error) {
    console.error('Erro ao buscar campos do documento:', error)
    return []
  }
}

export function getAllDocumentFields(): WorkDocumentField[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.FIELDS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar campos:', error)
    return []
  }
}

// ===== WORK FACTS (Fonte Única) =====
export function getWorkFacts(workId: string): WorkFacts {
  if (typeof window === 'undefined') return { workId }

  try {
    const documents = getDocumentsByWork(workId)
    const fields = getDocumentFields(workId)

    const facts: WorkFacts = { workId }

    // Agregar campos por prioridade (versões mais recentes sobrescrevem)
    const contractFields: Record<string, any> = {}
    const portariaGestorFields: Record<string, any> = {}
    const portariaFiscalFields: Record<string, any> = {}

    // Processar campos estruturados
    fields.forEach((field) => {
      const [category, ...rest] = field.key.split('.')
      const subKey = rest.join('.')

      if (category === 'contract') {
        contractFields[subKey] = field.value
      } else if (category === 'portariaGestor') {
        portariaGestorFields[subKey] = field.value
      } else if (category === 'portariaFiscal') {
        portariaFiscalFields[subKey] = field.value
      }
    })

    // Construir objeto de facts
    if (Object.keys(contractFields).length > 0) {
      facts.contract = contractFields
    }
    if (Object.keys(portariaGestorFields).length > 0) {
      facts.portariaGestor = portariaGestorFields
    }
    if (Object.keys(portariaFiscalFields).length > 0) {
      facts.portariaFiscal = portariaFiscalFields
    }

    return facts
  } catch (error) {
    console.error('Erro ao buscar facts da obra:', error)
    return { workId }
  }
}

// ===== DIÁRIO DE OBRA =====
export function saveDiarioObra(diario: DiarioObra): void {
  if (typeof window === 'undefined') return

  try {
    const diarios = getAllDiariosObra()
    const index = diarios.findIndex((d) => d.id === diario.id)
    if (index >= 0) {
      diarios[index] = { ...diario, updatedAt: new Date().toISOString() }
    } else {
      diarios.push(diario)
    }
    localStorage.setItem(STORAGE_KEYS.DIARIOS, JSON.stringify(diarios))
  } catch (error) {
    console.error('Erro ao salvar diário de obra:', error)
  }
}

export function getDiarioObra(diarioId: string): DiarioObra | null {
  if (typeof window === 'undefined') return null

  try {
    const diarios = getAllDiariosObra()
    return diarios.find((d) => d.id === diarioId) || null
  } catch (error) {
    console.error('Erro ao buscar diário de obra:', error)
    return null
  }
}

export function getDiariosByWork(workId: string): DiarioObra[] {
  if (typeof window === 'undefined') return []

  try {
    const diarios = getAllDiariosObra()
    return diarios
      .filter((d) => d.workId === workId)
      .map((d) => ({
        ...d,
        tipo: d.tipo || 'diario', // Garantir tipo padrão
      }))
      .sort((a, b) => {
        // Ordenar: mensais primeiro, depois semanais, depois diários
        const tipoOrder = { mensal: 0, semanal: 1, diario: 2 }
        const tipoA = tipoOrder[a.tipo as keyof typeof tipoOrder] ?? 2
        const tipoB = tipoOrder[b.tipo as keyof typeof tipoOrder] ?? 2
        
        if (tipoA !== tipoB) {
          return tipoA - tipoB
        }
        
        // Se mesmo tipo, ordenar por data mais recente primeiro
        return new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime()
      })
  } catch (error) {
    console.error('Erro ao buscar diários da obra:', error)
    return []
  }
}

export function getAllDiariosObra(): DiarioObra[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.DIARIOS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar diários:', error)
    return []
  }
}

export function deleteDiarioObra(diarioId: string): void {
  if (typeof window === 'undefined') return

  try {
    const diarios = getAllDiariosObra()
    const filtered = diarios.filter((d) => d.id !== diarioId)
    localStorage.setItem(STORAGE_KEYS.DIARIOS, JSON.stringify(filtered))
  } catch (error) {
    console.error('Erro ao deletar diário de obra:', error)
  }
}

// ===== MEDIÇÕES =====
export function saveMedicao(medicao: Medicao): void {
  if (typeof window === 'undefined') return

  try {
    const medicoes = getAllMedicoes()
    const index = medicoes.findIndex((m) => m.id === medicao.id)
    if (index >= 0) {
      medicoes[index] = { ...medicao, updatedAt: new Date().toISOString() }
    } else {
      medicoes.push(medicao)
    }
    localStorage.setItem(STORAGE_KEYS.MEDICOES, JSON.stringify(medicoes))
  } catch (error) {
    console.error('Erro ao salvar medição:', error)
  }
}

export function getMedicao(medicaoId: string): Medicao | null {
  if (typeof window === 'undefined') return null

  try {
    const medicoes = getAllMedicoes()
    return medicoes.find((m) => m.id === medicaoId) || null
  } catch (error) {
    console.error('Erro ao buscar medição:', error)
    return null
  }
}

export function getMedicoesByWork(workId: string): Medicao[] {
  if (typeof window === 'undefined') return []

  try {
    const medicoes = getAllMedicoes()
    return medicoes.filter((m) => m.workId === workId).sort((a, b) => {
      // Ordenar por competência (mais recente primeiro)
      return b.competencia.localeCompare(a.competencia)
    })
  } catch (error) {
    console.error('Erro ao buscar medições da obra:', error)
    return []
  }
}

export function getAllMedicoes(): Medicao[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.MEDICOES)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar medições:', error)
    return []
  }
}

export function deleteMedicao(medicaoId: string): void {
  if (typeof window === 'undefined') return

  try {
    const medicoes = getAllMedicoes()
    const filtered = medicoes.filter((m) => m.id !== medicaoId)
    localStorage.setItem(STORAGE_KEYS.MEDICOES, JSON.stringify(filtered))
  } catch (error) {
    console.error('Erro ao deletar medição:', error)
  }
}

/**
 * Gera o próximo número de medição para uma obra
 */
export function getNextMedicaoNumber(workId: string): string {
  if (typeof window === 'undefined') return '001'

  try {
    const medicoes = getMedicoesByWork(workId)
    const nextNumber = medicoes.length + 1
    return String(nextNumber).padStart(3, '0')
  } catch (error) {
    console.error('Erro ao gerar número da medição:', error)
    return '001'
  }
}

// ===== RESPONSÁVEIS =====
export function saveResponsavel(responsavel: Responsavel): void {
  if (typeof window === 'undefined') return

  try {
    const responsaveis = getAllResponsaveis()
    const index = responsaveis.findIndex((r) => r.id === responsavel.id)
    if (index >= 0) {
      responsaveis[index] = { ...responsavel, updatedAt: new Date().toISOString() }
    } else {
      responsaveis.push(responsavel)
    }
    localStorage.setItem(STORAGE_KEYS.RESPONSAVEIS, JSON.stringify(responsaveis))
  } catch (error) {
    console.error('Erro ao salvar responsável:', error)
  }
}

export function getResponsavel(responsavelId: string): Responsavel | null {
  if (typeof window === 'undefined') return null

  try {
    const responsaveis = getAllResponsaveis()
    return responsaveis.find((r) => r.id === responsavelId) || null
  } catch (error) {
    console.error('Erro ao buscar responsável:', error)
    return null
  }
}

export function getResponsaveisByWork(workId: string): Responsavel[] {
  if (typeof window === 'undefined') return []

  try {
    const responsaveis = getAllResponsaveis()
    return responsaveis.filter((r) => r.workId === workId)
  } catch (error) {
    console.error('Erro ao buscar responsáveis da obra:', error)
    return []
  }
}

export function getAllResponsaveis(): Responsavel[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.RESPONSAVEIS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar responsáveis:', error)
    return []
  }
}

export function deleteResponsavel(responsavelId: string): void {
  if (typeof window === 'undefined') return

  try {
    const responsaveis = getAllResponsaveis()
    const filtered = responsaveis.filter((r) => r.id !== responsavelId)
    localStorage.setItem(STORAGE_KEYS.RESPONSAVEIS, JSON.stringify(filtered))
  } catch (error) {
    console.error('Erro ao deletar responsável:', error)
  }
}

export function deleteResponsaveisByWork(workId: string): void {
  if (typeof window === 'undefined') return

  try {
    const responsaveis = getAllResponsaveis()
    const filtered = responsaveis.filter((r) => r.workId !== workId)
    localStorage.setItem(STORAGE_KEYS.RESPONSAVEIS, JSON.stringify(filtered))
  } catch (error) {
    console.error('Erro ao deletar responsáveis da obra:', error)
  }
}

// ===== NORMAS REGULAMENTADORAS (NRs) =====
export function saveNormaRegulamentadora(nr: NormaRegulamentadora): void {
  if (typeof window === 'undefined') return

  try {
    const nrs = getAllNormasRegulamentadoras()
    const index = nrs.findIndex((n) => n.id === nr.id)
    if (index >= 0) {
      nrs[index] = { ...nr, updatedAt: new Date().toISOString() }
    } else {
      nrs.push(nr)
    }
    localStorage.setItem(STORAGE_KEYS.NORMAS_REGULAMENTADORAS, JSON.stringify(nrs))
  } catch (error) {
    console.error('Erro ao salvar norma regulamentadora:', error)
  }
}

export function getNormaRegulamentadora(nrId: string): NormaRegulamentadora | null {
  if (typeof window === 'undefined') return null

  try {
    const nrs = getAllNormasRegulamentadoras()
    return nrs.find((n) => n.id === nrId) || null
  } catch (error) {
    console.error('Erro ao buscar norma regulamentadora:', error)
    return null
  }
}

export function getAllNormasRegulamentadoras(): NormaRegulamentadora[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.NORMAS_REGULAMENTADORAS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar normas regulamentadoras:', error)
    return []
  }
}

export function getNormasAtivas(): NormaRegulamentadora[] {
  if (typeof window === 'undefined') return []

  try {
    const nrs = getAllNormasRegulamentadoras()
    return nrs.filter((nr) => nr.situacao === 'ativa')
  } catch (error) {
    console.error('Erro ao buscar normas ativas:', error)
    return []
  }
}

// ===== NÃO CONFORMIDADES (NCs) =====
export function saveNaoConformidade(nc: NaoConformidade): void {
  if (typeof window === 'undefined') return

  try {
    const ncs = getAllNaoConformidades()
    const index = ncs.findIndex((n) => n.id === nc.id)
    if (index >= 0) {
      ncs[index] = { ...nc, updatedAt: new Date().toISOString() }
    } else {
      ncs.push(nc)
    }
    localStorage.setItem(STORAGE_KEYS.NAO_CONFORMIDADES, JSON.stringify(ncs))
  } catch (error) {
    console.error('Erro ao salvar não conformidade:', error)
  }
}

export function getNaoConformidade(ncId: string): NaoConformidade | null {
  if (typeof window === 'undefined') return null

  try {
    const ncs = getAllNaoConformidades()
    return ncs.find((n) => n.id === ncId) || null
  } catch (error) {
    console.error('Erro ao buscar não conformidade:', error)
    return null
  }
}

export function getAllNaoConformidades(): NaoConformidade[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.NAO_CONFORMIDADES)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar não conformidades:', error)
    return []
  }
}

export function getNaoConformidadesByWork(workId: string): NaoConformidade[] {
  if (typeof window === 'undefined') return []

  try {
    const ncs = getAllNaoConformidades()
    return ncs.filter((nc) => nc.obraId === workId).sort((a, b) => {
      return new Date(b.dataAbertura).getTime() - new Date(a.dataAbertura).getTime()
    })
  } catch (error) {
    console.error('Erro ao buscar não conformidades da obra:', error)
    return []
  }
}

export function getNaoConformidadesCriticasAbertas(): NaoConformidade[] {
  if (typeof window === 'undefined') return []

  try {
    const ncs = getAllNaoConformidades()
    return ncs.filter((nc) => nc.categoria === 'critica' && nc.status !== 'encerrada')
  } catch (error) {
    console.error('Erro ao buscar NCs críticas abertas:', error)
    return []
  }
}

export function getNextNCRegistroNumber(): string {
  if (typeof window === 'undefined') return 'NC-2025-001'

  try {
    const ncs = getAllNaoConformidades()
    const ano = new Date().getFullYear()
    const ncsAno = ncs.filter((nc) => nc.numeroRegistro.startsWith(`NC-${ano}`))
    const nextNumber = ncsAno.length + 1
    return `NC-${ano}-${String(nextNumber).padStart(3, '0')}`
  } catch (error) {
    console.error('Erro ao gerar número de registro da NC:', error)
    return 'NC-2025-001'
  }
}

// ===== EMRs (EXIGÊNCIAS MÍNIMAS DE REFERÊNCIA) =====
export function saveEMR(emr: EMR): void {
  if (typeof window === 'undefined') return
  try {
    const emrs = getAllEMRs()
    const index = emrs.findIndex((e) => e.id === emr.id)
    if (index >= 0) {
      emrs[index] = { ...emr, updatedAt: new Date().toISOString() }
    } else {
      emrs.push(emr)
    }
    localStorage.setItem(STORAGE_KEYS.EMRS, JSON.stringify(emrs))
  } catch (error) {
    console.error('Erro ao salvar EMR:', error)
  }
}

export function getEMR(emrId: string): EMR | null {
  if (typeof window === 'undefined') return null
  try {
    const emrs = getAllEMRs()
    return emrs.find((e) => e.id === emrId) || null
  } catch (error) {
    console.error('Erro ao buscar EMR:', error)
    return null
  }
}

export function getAllEMRs(): EMR[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEYS.EMRS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar EMRs:', error)
    return []
  }
}

export function getEMRsByEngenharia(engenharia: string): EMR[] {
  if (typeof window === 'undefined') return []
  try {
    const emrs = getAllEMRs()
    return emrs.filter((e) => e.engenharia === engenharia && e.situacao === 'ativa')
  } catch (error) {
    console.error('Erro ao buscar EMRs por engenharia:', error)
    return []
  }
}

// ===== MODELOS DE INSPEÇÃO =====
export function saveModeloInspecao(modelo: ModeloInspecao): void {
  if (typeof window === 'undefined') return
  try {
    const modelos = getAllModelosInspecao()
    const index = modelos.findIndex((m) => m.id === modelo.id)
    if (index >= 0) {
      modelos[index] = { ...modelo, updatedAt: new Date().toISOString() }
    } else {
      modelos.push(modelo)
    }
    localStorage.setItem(STORAGE_KEYS.MODELOS_INSPECAO, JSON.stringify(modelos))
  } catch (error) {
    console.error('Erro ao salvar modelo de inspeção:', error)
  }
}

export function getModeloInspecao(modeloId: string): ModeloInspecao | null {
  if (typeof window === 'undefined') return null
  try {
    const modelos = getAllModelosInspecao()
    return modelos.find((m) => m.id === modeloId) || null
  } catch (error) {
    console.error('Erro ao buscar modelo de inspeção:', error)
    return null
  }
}

export function getAllModelosInspecao(): ModeloInspecao[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MODELOS_INSPECAO)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar modelos de inspeção:', error)
    return []
  }
}

export function getModelosAtivos(): ModeloInspecao[] {
  if (typeof window === 'undefined') return []
  try {
    const modelos = getAllModelosInspecao()
    return modelos.filter((m) => m.situacao === 'ativa')
  } catch (error) {
    console.error('Erro ao buscar modelos ativos:', error)
    return []
  }
}

// ===== CHECKLISTS =====
export function saveChecklist(checklist: Checklist): void {
  if (typeof window === 'undefined') return
  try {
    const checklists = getAllChecklists()
    const index = checklists.findIndex((c) => c.id === checklist.id)
    if (index >= 0) {
      checklists[index] = { ...checklist, updatedAt: new Date().toISOString() }
    } else {
      checklists.push(checklist)
    }
    localStorage.setItem(STORAGE_KEYS.CHECKLISTS, JSON.stringify(checklists))
  } catch (error) {
    console.error('Erro ao salvar checklist:', error)
  }
}

export function getChecklist(checklistId: string): Checklist | null {
  if (typeof window === 'undefined') return null
  try {
    const checklists = getAllChecklists()
    return checklists.find((c) => c.id === checklistId) || null
  } catch (error) {
    console.error('Erro ao buscar checklist:', error)
    return null
  }
}

export function getAllChecklists(): Checklist[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CHECKLISTS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar checklists:', error)
    return []
  }
}

export function getChecklistsByWork(workId: string): Checklist[] {
  if (typeof window === 'undefined') return []
  try {
    const checklists = getAllChecklists()
    return checklists.filter((c) => c.obraId === workId).sort((a, b) => {
      return new Date(b.dataInspecao).getTime() - new Date(a.dataInspecao).getTime()
    })
  } catch (error) {
    console.error('Erro ao buscar checklists da obra:', error)
    return []
  }
}

export function getNextChecklistRegistroNumber(): string {
  if (typeof window === 'undefined') return 'CHK-2025-001'
  try {
    const checklists = getAllChecklists()
    const ano = new Date().getFullYear()
    const chksAno = checklists.filter((c) => c.numeroRegistro.startsWith(`CHK-${ano}`))
    const nextNumber = chksAno.length + 1
    return `CHK-${ano}-${String(nextNumber).padStart(3, '0')}`
  } catch (error) {
    console.error('Erro ao gerar número de registro do checklist:', error)
    return 'CHK-2025-001'
  }
}

// ===== ADITIVOS =====
export function saveAditivo(aditivo: Aditivo): void {
  if (typeof window === 'undefined') return

  try {
    const aditivos = getAllAditivos()
    const index = aditivos.findIndex((a) => a.id === aditivo.id)
    if (index >= 0) {
      aditivos[index] = { ...aditivo, dataAtualizacao: new Date().toISOString() }
    } else {
      aditivos.push(aditivo)
    }
    localStorage.setItem(STORAGE_KEYS.ADITIVOS, JSON.stringify(aditivos))
  } catch (error) {
    console.error('Erro ao salvar aditivo:', error)
  }
}

export function getAditivo(aditivoId: string): Aditivo | null {
  if (typeof window === 'undefined') return null

  try {
    const aditivos = getAllAditivos()
    return aditivos.find((a) => a.id === aditivoId) || null
  } catch (error) {
    console.error('Erro ao buscar aditivo:', error)
    return null
  }
}

export function getAllAditivos(): Aditivo[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEYS.ADITIVOS)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar aditivos:', error)
    return []
  }
}

export function getAditivosByWork(workId: string): Aditivo[] {
  if (typeof window === 'undefined') return []

  try {
    const aditivos = getAllAditivos()
    return aditivos.filter((a) => a.obraId === workId).sort((a, b) => {
      return new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime()
    })
  } catch (error) {
    console.error('Erro ao buscar aditivos da obra:', error)
    return []
  }
}

export function deleteAditivo(aditivoId: string): void {
  if (typeof window === 'undefined') return

  try {
    const aditivos = getAllAditivos()
    const filtered = aditivos.filter((a) => a.id !== aditivoId)
    localStorage.setItem(STORAGE_KEYS.ADITIVOS, JSON.stringify(filtered))
  } catch (error) {
    console.error('Erro ao excluir aditivo:', error)
  }
}

export function getNextAditivoNumber(obraId: string): string {
  if (typeof window === 'undefined') return '001'

  try {
    const aditivos = getAditivosByWork(obraId)
    const numero = (aditivos.length + 1).toString().padStart(3, '0')
    return numero
  } catch (error) {
    console.error('Erro ao gerar número do aditivo:', error)
    return '001'
  }
}





