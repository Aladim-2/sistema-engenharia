// Extrator de dados da Portaria de Designação
// Extrai automaticamente informações dos responsáveis (Fiscal e Gestor) de uma portaria em PDF

import { Responsavel, TipoResponsavel } from './types'

export interface ExtractedResponsavel {
  nome: string
  cargo: string
  tipo: TipoResponsavel
  matricula?: string
  orgao?: string
  secretaria?: string
}

export interface ExtractedPortariaData {
  numeroPortaria?: string
  dataPortaria?: string
  orgao?: string
  secretaria?: string
  responsaveis: ExtractedResponsavel[]
}

/**
 * Extrai dados da portaria de designação de um arquivo PDF
 * Usa PDF.js para ler o texto do PDF e regex para extrair informações
 */
export async function extractPortariaData(file: File): Promise<ExtractedPortariaData> {
  try {
    // Importa PDF.js dinamicamente
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf')
    const pdfjs = pdfjsLib.default || pdfjsLib
    
    // Configura worker se necessário
    if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
      const version = pdfjs.version || '3.11.174'
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`
    }

    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise
    
    let fullText = ''
    
    // Extrai texto de todas as páginas
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
      fullText += pageText + '\n'
    }

    return parsePortariaText(fullText)
  } catch (error) {
    console.error('Erro ao extrair dados da portaria:', error)
    throw new Error('Erro ao processar o PDF da portaria. Verifique se o arquivo é válido.')
  }
}

/**
 * Parse do texto extraído do PDF para identificar responsáveis
 */
function parsePortariaText(text: string): ExtractedPortariaData {
  const normalizedText = text.toLowerCase()
  const result: ExtractedPortariaData = {
    responsaveis: [],
  }

  // Extrai número da portaria
  const numeroMatch = text.match(/portaria\s*(?:n[º°]?|n[o°]?\.?)\s*([\d\/\-]+)/i)
  if (numeroMatch) {
    result.numeroPortaria = numeroMatch[1].trim()
  }

  // Extrai data da portaria
  const dataMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/g)
  if (dataMatch && dataMatch.length > 0) {
    const [dia, mes, ano] = dataMatch[0].replace(/[\/\-]/g, '/').split('/')
    const anoCompleto = ano.length === 2 ? `20${ano}` : ano
    result.dataPortaria = `${anoCompleto}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`
  }

  // Extrai órgão/secretaria
  const orgaoMatch = text.match(/(?:órgão|orgao|secretaria|departamento|coordenadoria)[:\s]+([^\n,\.]+)/i)
  if (orgaoMatch) {
    result.orgao = orgaoMatch[1].trim()
  }

  const secretariaMatch = text.match(/secretaria\s+(?:de\s+)?([^\n,\.]+)/i)
  if (secretariaMatch) {
    result.secretaria = secretariaMatch[1].trim()
  }

  // Procura por Fiscal de Contrato
  const fiscalPatterns = [
    /fiscal\s+(?:de\s+)?(?:contrato|obra)[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
    /designa(?:r|ção)\s+(?:o\s+)?fiscal[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
    /fiscal[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
  ]

  for (const pattern of fiscalPatterns) {
    const match = text.match(pattern)
    if (match) {
      const nome = match[1].trim()
      // Procura cargo após o nome
      const cargoMatch = text.match(new RegExp(`${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\n]{0,200}(?:cargo|função|matrícula|matricula)[:\\s]+([^\\n,]+)`, 'i'))
      const cargo = cargoMatch ? cargoMatch[1].trim() : 'Fiscal de Contrato'
      
      // Procura matrícula
      const matriculaMatch = text.match(new RegExp(`${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\n]{0,200}(?:matrícula|matricula|matr\\.?)[:\\s]+([^\\n,]+)`, 'i'))
      const matricula = matriculaMatch ? matriculaMatch[1].trim() : undefined

      result.responsaveis.push({
        nome,
        cargo,
        tipo: 'fiscal',
        matricula,
      })
      break
    }
  }

  // Procura por Gestor de Contrato
  const gestorPatterns = [
    /gestor\s+(?:de\s+)?(?:contrato|obra)[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
    /designa(?:r|ção)\s+(?:o\s+)?gestor[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
    /gestor[:\s]+([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+(?:[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà\s]+)*)/i,
  ]

  for (const pattern of gestorPatterns) {
    const match = text.match(pattern)
    if (match) {
      const nome = match[1].trim()
      // Procura cargo após o nome
      const cargoMatch = text.match(new RegExp(`${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\n]{0,200}(?:cargo|função|matrícula|matricula)[:\\s]+([^\\n,]+)`, 'i'))
      const cargo = cargoMatch ? cargoMatch[1].trim() : 'Gestor de Contrato'
      
      // Procura matrícula
      const matriculaMatch = text.match(new RegExp(`${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\n]{0,200}(?:matrícula|matricula|matr\\.?)[:\\s]+([^\\n,]+)`, 'i'))
      const matricula = matriculaMatch ? matriculaMatch[1].trim() : undefined

      result.responsaveis.push({
        nome,
        cargo,
        tipo: 'gestor',
        matricula,
      })
      break
    }
  }

  // Se não encontrou pelos padrões, tenta encontrar nomes próximos a palavras-chave
  if (result.responsaveis.length === 0) {
    // Procura por seções que mencionam fiscal ou gestor
    const sections = text.split(/\n+/)
    for (let i = 0; i < sections.length; i++) {
      const section = sections[i].toLowerCase()
      
      if (section.includes('fiscal') && !result.responsaveis.some(r => r.tipo === 'fiscal')) {
        // Procura nome na mesma linha ou próxima
        const nomeMatch = sections[i]?.match(/([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà]+(?:\s+[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà]+)+)/)
        if (nomeMatch) {
          result.responsaveis.push({
            nome: nomeMatch[1].trim(),
            cargo: 'Fiscal de Contrato',
            tipo: 'fiscal',
          })
        }
      }
      
      if (section.includes('gestor') && !result.responsaveis.some(r => r.tipo === 'gestor')) {
        // Procura nome na mesma linha ou próxima
        const nomeMatch = sections[i]?.match(/([A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà]+(?:\s+[A-ZÁÉÍÓÚÇÃÕÂÊÔÀ][a-záéíóúçãõâêôà]+)+)/)
        if (nomeMatch) {
          result.responsaveis.push({
            nome: nomeMatch[1].trim(),
            cargo: 'Gestor de Contrato',
            tipo: 'gestor',
          })
        }
      }
    }
  }

  return result
}





