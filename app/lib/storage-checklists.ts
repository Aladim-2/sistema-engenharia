// Storage functions para Checklists, EMRs e Modelos de Inspeção

import { EMR, ModeloInspecao, Checklist } from './types'

const STORAGE_KEYS = {
  EMRS: 'sigef-emrs',
  MODELOS_INSPECAO: 'sigef-modelos-inspecao',
  CHECKLISTS: 'sigef-checklists',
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




