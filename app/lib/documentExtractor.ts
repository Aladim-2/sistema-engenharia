// Serviço de extração automática de informações dos documentos
// Estrutura preparada para integração com IA/OCR no futuro

import { DocumentType, Work } from './types'

export interface ExtractedData {
  // Identificação Administrativa
  nome?: string
  unidade?: string
  local?: string
  endereco?: string
  
  // Datas
  dataInicio?: string
  dataTermino?: string
  
  // Tipo de Medição
  tipoMedicao?: 'unica' | 'parcial'
  
  // Coordenadas
  latitude?: number
  longitude?: number
  
  // Estruturas
  estruturaFinanceira?: string
  estruturaTecnica?: string
  
  // Contrato
  contractNumber?: string
  contractValue?: number
  
  // Outros
  [key: string]: any
}

/**
 * Extrai informações de um documento e mapeia para campos do formulário
 * Esta é uma versão simulada - em produção, integraria com IA/OCR
 */
export function extractDocumentData(
  documentType: DocumentType,
  fileName: string,
  metadata?: {
    numero?: string
    issuedAt?: string
    issuer?: string
    version?: string
    observacao?: string
  }
): ExtractedData {
  const extracted: ExtractedData = {}

  switch (documentType) {
    case 'DFD_DOD':
      // DOD geralmente contém: nome da obra, unidade, localização
      // Simulação: extrair do nome do arquivo ou metadata
      if (fileName) {
        // Tentar extrair nome da obra do nome do arquivo
        const nameMatch = fileName.match(/([^/\\]+?)(?:\.(pdf|doc|docx))?$/i)
        if (nameMatch) {
          let nomeObra = nameMatch[1]
            .replace(/[-_]/g, ' ')
            .replace(/\b(dod|dfd|demanda|oficializacao)\b/gi, '')
            .trim()
          if (nomeObra) {
            extracted.nome = nomeObra
          }
        }
      }
      if (metadata?.observacao) {
        // Tentar extrair informações da observação
        const obs = metadata.observacao
        // Extrair unidade gestora
        const unidadeMatch = obs.match(/(?:secretaria|departamento|coordenadoria)[^,\.]*/i)
        if (unidadeMatch) {
          extracted.unidade = unidadeMatch[0].trim()
        }
        // Extrair local/endereço
        const enderecoMatch = obs.match(/(?:rua|av|avenida|praça|bairro|local)[^,\.]*/i)
        if (enderecoMatch) {
          extracted.local = enderecoMatch[0].trim()
          extracted.endereco = obs.match(/(?:rua|av|avenida|praça)[^,\.]*(?:,\s*\d+)?[^,\.]*/i)?.[0]?.trim()
        }
      }
      break

    case 'CONTRATO':
      // Contrato contém: datas, número, valor, tipo de medição
      if (metadata?.numero) {
        extracted.contractNumber = metadata.numero
      }
      if (metadata?.issuedAt) {
        // Data de emissão do contrato pode ser usada como data de início
        extracted.dataInicio = metadata.issuedAt.split('T')[0] // Apenas a data, sem hora
      }
      // Tentar extrair informações do nome do arquivo
      if (fileName) {
        const nameLower = fileName.toLowerCase()
        // Procurar por padrões de data no nome do arquivo
        const datePattern = /(\d{2}[\/\-]\d{2}[\/\-]\d{4})/g
        const dates = fileName.match(datePattern)
        if (dates && dates.length >= 1) {
          // Converter formato brasileiro para ISO
          const [dia, mes, ano] = dates[0].replace(/[\/\-]/g, '/').split('/')
          if (dia && mes && ano) {
            extracted.dataInicio = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
          }
        }
        // Procurar por tipo de medição no nome
        if (nameLower.includes('única') || nameLower.includes('unica') || nameLower.includes('100%')) {
          extracted.tipoMedicao = 'unica'
        } else if (nameLower.includes('parcial') || nameLower.includes('faseada')) {
          extracted.tipoMedicao = 'parcial'
        }
      }
      // Em produção, IA extrairia datas do PDF automaticamente
      // Por enquanto, campos estruturados preenchidos manualmente também preenchem o formulário
      break

    case 'DOTACAO':
      // Dotação contém: estrutura financeira, valor
      if (metadata?.observacao) {
        extracted.estruturaFinanceira = metadata.observacao
      }
      // Em produção, extrairia valor da dotação do PDF
      break

    case 'ETP':
      // ETP contém: informações técnicas, estrutura técnica
      if (metadata?.observacao) {
        extracted.estruturaTecnica = metadata.observacao
      }
      break

    case 'PORTARIA_GESTOR':
    case 'PORTARIA_FISCAL':
      // Portarias contêm: responsável, data
      if (metadata?.issuer) {
        // Em produção, extrairia nome do gestor/fiscal do documento
      }
      if (metadata?.issuedAt) {
        // Data da portaria pode ser usada como referência
      }
      break

    case 'RISCOS':
      // Análise de riscos pode conter informações sobre tipo de medição
      if (metadata?.observacao) {
        const obs = metadata.observacao.toLowerCase()
        if (obs.includes('medição única') || obs.includes('pagamento único')) {
          extracted.tipoMedicao = 'unica'
        } else if (obs.includes('parcial') || obs.includes('faseada')) {
          extracted.tipoMedicao = 'parcial'
        }
      }
      break

    case 'TR_PROJETO':
      // TR/Projeto pode conter: endereço, coordenadas, localização, nome da obra
      if (fileName) {
        // Extrair nome da obra do arquivo
        const nameMatch = fileName.match(/([^/\\]+?)(?:\.(pdf|doc|docx))?$/i)
        if (nameMatch) {
          let nomeObra = nameMatch[1]
            .replace(/[-_]/g, ' ')
            .replace(/\b(tr|termo|referencia|projeto)\b/gi, '')
            .trim()
          if (nomeObra && !extracted.nome) {
            extracted.nome = nomeObra
          }
        }
      }
      if (metadata?.observacao) {
        const obs = metadata.observacao
        // Tentar extrair endereço completo
        const addressMatch = obs.match(/(rua|av|avenida|praça|logradouro)[^,\.]+(?:,\s*\d+)?[^,\.]*(?:,\s*[^,\.]+)?/i)
        if (addressMatch) {
          extracted.endereco = addressMatch[0].trim()
        }
        // Tentar extrair coordenadas (formato: -10.797200, -39.271800)
        const coordMatch = obs.match(/(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)/)
        if (coordMatch) {
          extracted.latitude = parseFloat(coordMatch[1])
          extracted.longitude = parseFloat(coordMatch[2])
        }
        // Extrair local/bairro
        const localMatch = obs.match(/(?:bairro|local|município|municipio)[:\s]+([^,\.]+)/i)
        if (localMatch) {
          extracted.local = localMatch[1].trim()
        }
      }
      break
  }

  return extracted
}

/**
 * Mescla dados extraídos com dados existentes da obra
 * Prioriza dados existentes (não sobrescreve se já preenchido)
 */
export function mergeExtractedData(
  currentWork: Partial<Work>,
  extracted: ExtractedData
): Partial<Work> {
  const merged = { ...currentWork }

  // Preencher apenas campos vazios
  if (!merged.nome && extracted.nome) {
    merged.nome = extracted.nome
  }
  if (!merged.unidade && extracted.unidade) {
    merged.unidade = extracted.unidade
  }
  if (!merged.local && extracted.local) {
    merged.local = extracted.local
  }
  if (!merged.endereco && extracted.endereco) {
    merged.endereco = extracted.endereco
  }
  if (!merged.dataInicioPrevista && extracted.dataInicio) {
    merged.dataInicioPrevista = extracted.dataInicio
  }
  if (!merged.dataTerminoPrevista && extracted.dataTermino) {
    merged.dataTerminoPrevista = extracted.dataTermino
  }
  if (!merged.tipoMedicao && extracted.tipoMedicao) {
    merged.tipoMedicao = extracted.tipoMedicao
  }
  if (!merged.estruturaFinanceira && extracted.estruturaFinanceira) {
    merged.estruturaFinanceira = extracted.estruturaFinanceira
  }
  if (!merged.estruturaTecnica && extracted.estruturaTecnica) {
    merged.estruturaTecnica = extracted.estruturaTecnica
  }

  return merged
}

/**
 * Extrai informações de múltiplos documentos e consolida
 */
export function extractFromMultipleDocuments(
  documents: Array<{
    type: DocumentType
    fileName: string
    metadata?: {
      numero?: string
      issuedAt?: string
      issuer?: string
      version?: string
      observacao?: string
    }
  }>
): ExtractedData {
  const consolidated: ExtractedData = {}

  documents.forEach((doc) => {
    const extracted = extractDocumentData(doc.type, doc.fileName, doc.metadata)
    
    // Mesclar dados (últimos documentos têm prioridade)
    Object.assign(consolidated, extracted)
  })

  return consolidated
}

