// Serviço real de Capacitação - NENHUMA FUNÇÃO MOCKADA

import { logAuditoria } from '../configStorage'

export interface MaterialCapacitacao {
  id: string
  tipo: 'pdf' | 'video' | 'doc' | 'planilha' | 'template'
  titulo: string
  descricao: string
  categoria: 'medicao' | 'fiscalizacao' | 'nc' | 'checklist' | 'rdo' | 'geral'
  url?: string
  arquivo?: string // Base64 ou URL
  versao: string
  dataCriacao: string
  dataAtualizacao: string
  criadoPor: string
  tags: string[]
}

export interface ProgressoCapacitacao {
  usuario: string
  materialId: string
  concluido: boolean
  dataConclusao?: string
  progresso: number // 0-100
  tempoGasto?: number // em minutos
}

const STORAGE_KEYS = {
  MATERIAIS: 'igec-materiais-capacitacao',
  PROGRESSO: 'igec-progresso-capacitacao',
}

// Listar materiais
export function listarMateriais(filtros?: {
  tipo?: string
  categoria?: string
  tag?: string
}): MaterialCapacitacao[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.MATERIAIS)
    let materiais: MaterialCapacitacao[] = stored ? JSON.parse(stored) : []
    
    // Aplicar filtros
    if (filtros) {
      if (filtros.tipo) {
        materiais = materiais.filter((m) => m.tipo === filtros.tipo)
      }
      if (filtros.categoria) {
        materiais = materiais.filter((m) => m.categoria === filtros.categoria)
      }
      if (filtros.tag) {
        materiais = materiais.filter((m) => m.tags.includes(filtros.tag!))
      }
    }
    
    return materiais.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime())
  } catch (error) {
    console.error('Erro ao listar materiais:', error)
    return []
  }
}

// Adicionar material
export function adicionarMaterial(
  material: Omit<MaterialCapacitacao, 'id' | 'dataCriacao' | 'dataAtualizacao' | 'criadoPor'>,
  usuario: string,
  ip?: string
): MaterialCapacitacao {
  if (typeof window === 'undefined') {
    throw new Error('Storage não disponível')
  }
  
  try {
    const materiais = listarMateriais()
    const novoMaterial: MaterialCapacitacao = {
      ...material,
      id: `mat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString(),
      criadoPor: usuario,
    }
    
    materiais.push(novoMaterial)
    localStorage.setItem(STORAGE_KEYS.MATERIAIS, JSON.stringify(materiais))
    
    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'material-capacitacao-adicionado',
      entidade: 'capacitacao',
      detalhes: `Material ${novoMaterial.titulo} adicionado`,
      ip,
    })
    
    return novoMaterial
  } catch (error) {
    console.error('Erro ao adicionar material:', error)
    throw error
  }
}

// Registrar progresso
export function registrarProgresso(
  progresso: ProgressoCapacitacao,
  usuario: string,
  ip?: string
): void {
  if (typeof window === 'undefined') return
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PROGRESSO)
    const progressos: ProgressoCapacitacao[] = stored ? JSON.parse(stored) : []
    
    const index = progressos.findIndex(
      (p) => p.usuario === progresso.usuario && p.materialId === progresso.materialId
    )
    
    if (index >= 0) {
      progressos[index] = progresso
    } else {
      progressos.push(progresso)
    }
    
    localStorage.setItem(STORAGE_KEYS.PROGRESSO, JSON.stringify(progressos))
    
    if (progresso.concluido) {
      logAuditoria({
        usuario,
        perfil: 'usuario',
        acao: 'capacitacao-concluida',
        entidade: 'capacitacao',
        detalhes: `Material ${progresso.materialId} concluído`,
        ip,
      })
    }
  } catch (error) {
    console.error('Erro ao registrar progresso:', error)
  }
}

// Obter progresso do usuário
export function obterProgressoUsuario(usuario: string): ProgressoCapacitacao[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PROGRESSO)
    const progressos: ProgressoCapacitacao[] = stored ? JSON.parse(stored) : []
    
    return progressos.filter((p) => p.usuario === usuario)
  } catch (error) {
    console.error('Erro ao obter progresso:', error)
    return []
  }
}

// Gerar certificado de capacitação
export function gerarCertificadoCapacitacao(usuario: string): { success: boolean; data?: any } {
  try {
    const progressos = obterProgressoUsuario(usuario)
    const materiaisConcluidos = progressos.filter((p) => p.concluido)
    
    if (materiaisConcluidos.length === 0) {
      return {
        success: false,
      }
    }
    
    const certificado = {
      usuario,
      dataEmissao: new Date().toISOString(),
      materiaisConcluidos: materiaisConcluidos.length,
      totalMateriais: listarMateriais().length,
      progresso: (materiaisConcluidos.length / listarMateriais().length) * 100,
    }
    
    return {
      success: true,
      data: certificado,
    }
  } catch (error) {
    console.error('Erro ao gerar certificado:', error)
    return {
      success: false,
    }
  }
}

// Inicializar materiais padrão
export function inicializarMateriaisPadrao(usuario: string): void {
  if (typeof window === 'undefined') return
  
  const materiaisExistentes = listarMateriais()
  if (materiaisExistentes.length > 0) return // Já inicializado
  
  const materiaisPadrao: Omit<MaterialCapacitacao, 'id' | 'dataCriacao' | 'dataAtualizacao'>[] = [
    {
      tipo: 'template',
      titulo: 'Fluxo de Medição',
      descricao: 'Template completo do fluxo de medição conforme Lei 14.133/2021',
      categoria: 'medicao',
      versao: '1.0',
      criadoPor: usuario,
      tags: ['medição', 'lei-14.133', 'template'],
    },
    {
      tipo: 'template',
      titulo: 'Fluxo de Fiscalização',
      descricao: 'Template do fluxo de fiscalização e campo',
      categoria: 'fiscalizacao',
      versao: '1.0',
      criadoPor: usuario,
      tags: ['fiscalização', 'campo', 'template'],
    },
    {
      tipo: 'template',
      titulo: 'Registro de NC',
      descricao: 'Template para registro de não conformidades',
      categoria: 'nc',
      versao: '1.0',
      criadoPor: usuario,
      tags: ['nc', 'não-conformidade', 'template'],
    },
    {
      tipo: 'template',
      titulo: 'Checklists por NR',
      descricao: 'Templates de checklists conforme NRs aplicáveis',
      categoria: 'checklist',
      versao: '1.0',
      criadoPor: usuario,
      tags: ['checklist', 'nr', 'template'],
    },
    {
      tipo: 'template',
      titulo: 'RDO (Diário, Semanal, Mensal)',
      descricao: 'Templates de RDO para diferentes periodicidades',
      categoria: 'rdo',
      versao: '1.0',
      criadoPor: usuario,
      tags: ['rdo', 'diário', 'template'],
    },
  ]
  
  materiaisPadrao.forEach((material) => {
    try {
      adicionarMaterial(material, usuario)
    } catch (error) {
      console.error('Erro ao adicionar material padrão:', error)
    }
  })
}




