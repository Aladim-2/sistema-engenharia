// Serviço centralizado de PDF - GARANTE ABNT E IDENTIDADE INSTITUCIONAL

import { getConfiguracaoGeral } from '../configStorage'

export interface PDFMetadata {
  obraNome?: string
  obraUnidade?: string
  contratoNumero?: string
  data?: string
  numeroDocumento?: string
}

// Obter identidade institucional para cabeçalhos
export function obterIdentidadeInstitucional(): {
  nomeOrgao: string
  cnpj: string
  enderecoOficial: string
} {
  try {
    if (typeof window === 'undefined') {
      return {
        nomeOrgao: 'Órgão não configurado',
        cnpj: '',
        enderecoOficial: '',
      }
    }
    const config = getConfiguracaoGeral()
    return {
      nomeOrgao: config?.identidade?.nomeOrgao || 'Órgão não configurado',
      cnpj: config?.identidade?.cnpj || '',
      enderecoOficial: config?.identidade?.enderecoOficial || '',
    }
  } catch (error) {
    console.error('Erro ao obter identidade:', error)
    return {
      nomeOrgao: 'Órgão não configurado',
      cnpj: '',
      enderecoOficial: '',
    }
  }
}

// Validar se PDF está completo (ABNT)
export function validarPDFABNT(metadata: PDFMetadata): { valido: boolean; erros: string[] } {
  const erros: string[] = []

  const identidade = obterIdentidadeInstitucional()
  if (!identidade.nomeOrgao || identidade.nomeOrgao === 'Órgão não configurado') {
    erros.push('Identidade institucional não configurada')
  }

  if (!metadata.data) {
    erros.push('Data do documento ausente')
  }

  if (!metadata.numeroDocumento) {
    erros.push('Número do documento ausente')
  }

  return {
    valido: erros.length === 0,
    erros,
  }
}

// Aplicar identidade institucional em PDFs
export function aplicarIdentidadeEmPDF(doc: any): void {
  try {
    const identidade = obterIdentidadeInstitucional()
    
    // Aplicar no cabeçalho (se doc for jsPDF)
    if (doc && typeof doc.text === 'function') {
      doc.setFontSize(12)
      doc.setFont('helvetica', 'bold')
      doc.text(identidade.nomeOrgao, 20, 20)
      
      if (identidade.cnpj) {
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.text(`CNPJ: ${identidade.cnpj}`, 20, 28)
      }
    }
  } catch (error) {
    console.error('Erro ao aplicar identidade em PDF:', error)
  }
}

