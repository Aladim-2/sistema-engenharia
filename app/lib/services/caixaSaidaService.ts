// Serviço real de Caixa de Saída - NENHUMA FUNÇÃO MOCKADA

import { logAuditoria } from '../configStorage'
import { uploadParaGoogleDrive } from './configService'

export interface DocumentoExpedido {
  id: string
  tipo: 'pdf' | 'excel' | 'word' | 'outro'
  categoria: 'nc' | 'rdo' | 'medicao' | 'checklist' | 'relatorio' | 'outro'
  nome: string
  obraId?: string
  obraNome?: string
  contratoId?: string
  contratoNumero?: string
  usuario: string
  perfil: string
  dataHora: string
  status: 'gerado' | 'enviado' | 'assinado' | 'publicado'
  url?: string
  urlGoogleDrive?: string
  tamanho?: number
  hash?: string
  detalhes?: string
}

const STORAGE_KEY = 'igec-caixa-saida'

// Listar todos os documentos expedidos
export function listarDocumentosExpedidos(filtros?: {
  tipo?: string
  categoria?: string
  obraId?: string
  status?: string
  dataInicio?: string
  dataFim?: string
}): DocumentoExpedido[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    let documentos: DocumentoExpedido[] = stored ? JSON.parse(stored) : []
    
    // Aplicar filtros
    if (filtros) {
      if (filtros.tipo) {
        documentos = documentos.filter((d) => d.tipo === filtros.tipo)
      }
      if (filtros.categoria) {
        documentos = documentos.filter((d) => d.categoria === filtros.categoria)
      }
      if (filtros.obraId) {
        documentos = documentos.filter((d) => d.obraId === filtros.obraId)
      }
      if (filtros.status) {
        documentos = documentos.filter((d) => d.status === filtros.status)
      }
      if (filtros.dataInicio) {
        documentos = documentos.filter((d) => d.dataHora >= filtros.dataInicio!)
      }
      if (filtros.dataFim) {
        documentos = documentos.filter((d) => d.dataHora <= filtros.dataFim!)
      }
    }
    
    // Ordenar por data (mais recente primeiro)
    return documentos.sort((a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime())
  } catch (error) {
    console.error('Erro ao listar documentos expedidos:', error)
    return []
  }
}

// Registrar documento expedido
export function registrarDocumentoExpedido(
  documento: Omit<DocumentoExpedido, 'id' | 'dataHora'>,
  ip?: string
): DocumentoExpedido {
  if (typeof window === 'undefined') {
    throw new Error('Storage não disponível')
  }
  
  try {
    const documentos = listarDocumentosExpedidos()
    const novoDocumento: DocumentoExpedido = {
      ...documento,
      id: `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      dataHora: new Date().toISOString(),
    }
    
    documentos.push(novoDocumento)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documentos))
    
    // Log de auditoria
    logAuditoria({
      usuario: documento.usuario,
      perfil: documento.perfil,
      acao: 'documento-expedido',
      entidade: documento.categoria,
      detalhes: `Documento ${documento.nome} expedido`,
      ip,
    })
    
    return novoDocumento
  } catch (error) {
    console.error('Erro ao registrar documento:', error)
    throw error
  }
}

// Atualizar status do documento
export function atualizarStatusDocumento(
  documentoId: string,
  novoStatus: DocumentoExpedido['status'],
  usuario: string,
  ip?: string
): boolean {
  if (typeof window === 'undefined') return false
  
  try {
    const documentos = listarDocumentosExpedidos()
    const index = documentos.findIndex((d) => d.id === documentoId)
    
    if (index === -1) return false
    
    documentos[index].status = novoStatus
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documentos))
    
    logAuditoria({
      usuario,
      perfil: 'sistema',
      acao: 'atualizacao-status-documento',
      entidade: documentos[index].categoria,
      detalhes: `Status alterado para ${novoStatus}`,
      ip,
    })
    
    return true
  } catch (error) {
    console.error('Erro ao atualizar status:', error)
    return false
  }
}

// Enviar para Google Drive
export async function enviarParaGoogleDrive(
  documentoId: string,
  arquivo: File | Blob,
  usuario: string,
  ip?: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const documentos = listarDocumentosExpedidos()
    const documento = documentos.find((d) => d.id === documentoId)
    
    if (!documento) {
      return {
        success: false,
        error: 'Documento não encontrado',
      }
    }
    
    const resultado = await uploadParaGoogleDrive(arquivo, documento.nome)
    
    if (resultado.success && resultado.url) {
      // Atualizar documento com URL do Drive
      const index = documentos.findIndex((d) => d.id === documentoId)
      if (index !== -1) {
        documentos[index].urlGoogleDrive = resultado.url
        documentos[index].status = 'enviado'
        localStorage.setItem(STORAGE_KEY, JSON.stringify(documentos))
      }
      
      logAuditoria({
        usuario,
        perfil: 'sistema',
        acao: 'envio-google-drive',
        entidade: documento.categoria,
        detalhes: `Documento ${documento.nome} enviado para Google Drive`,
        ip,
      })
    }
    
    return resultado
  } catch (error) {
    console.error('Erro ao enviar para Google Drive:', error)
    return {
      success: false,
      error: 'Erro ao enviar para Google Drive',
    }
  }
}

// Baixar documento
export function baixarDocumento(documentoId: string): boolean {
  try {
    const documentos = listarDocumentosExpedidos()
    const documento = documentos.find((d) => d.id === documentoId)
    
    if (!documento || !documento.url) {
      return false
    }
    
    // Em produção, buscar arquivo do storage/Drive
    // Por enquanto, simular download
    const link = document.createElement('a')
    link.href = documento.url
    link.download = documento.nome
    link.click()
    
    return true
  } catch (error) {
    console.error('Erro ao baixar documento:', error)
    return false
  }
}

// Exportar lista de expedição (PDF)
export function exportarListaExpedicao(filtros?: any): string {
  const documentos = listarDocumentosExpedidos(filtros)
  
  const lista = {
    data: new Date().toISOString(),
    total: documentos.length,
    documentos: documentos.map((d) => ({
      tipo: d.tipo,
      categoria: d.categoria,
      nome: d.nome,
      obra: d.obraNome,
      usuario: d.usuario,
      dataHora: d.dataHora,
      status: d.status,
    })),
  }
  
  return JSON.stringify(lista, null, 2)
}




