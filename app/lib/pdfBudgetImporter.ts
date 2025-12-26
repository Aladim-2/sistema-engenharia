/**
 * Serviço para importação de orçamentos/planilhas em PDF
 * Extrai tabelas de PDFs e converte para formato BudgetRow
 */

export interface BudgetRow {
  codigo: string
  descricao: string
  unidade: string
  qtd_contratada: number
  valor_unitario: number
}

interface TextItem {
  str: string
  x: number
  y: number
  width: number
  height: number
}

interface ParsedLine {
  y: number
  items: TextItem[]
}

const isDevelopment = process.env.NODE_ENV === 'development'

/**
 * Converte um número em formato pt-BR para número
 * Ex: "1.234,56" -> 1234.56
 */
function parseBrazilianNumber(str: string): number {
  if (!str) return 0
  
  // Remove espaços e caracteres não numéricos exceto vírgula e ponto
  let cleaned = str.trim().replace(/[^\d.,-]/g, '')
  
  // Se não tem vírgula nem ponto, é inteiro
  if (!cleaned.includes(',') && !cleaned.includes('.')) {
    return parseFloat(cleaned) || 0
  }
  
  // Detecta se vírgula é separador decimal (padrão BR)
  // ou se ponto é separador decimal (padrão US)
  const hasComma = cleaned.includes(',')
  const hasDot = cleaned.includes('.')
  
  if (hasComma && hasDot) {
    // Tem ambos: o último é o separador decimal
    const lastComma = cleaned.lastIndexOf(',')
    const lastDot = cleaned.lastIndexOf('.')
    if (lastComma > lastDot) {
      // Vírgula é decimal: "1.234,56"
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      // Ponto é decimal: "1,234.56"
      cleaned = cleaned.replace(/,/g, '')
    }
  } else if (hasComma) {
    // Só vírgula: pode ser decimal BR "123,45" ou milhar "1,234"
    // Assume que se tem mais de 2 dígitos após vírgula, é milhar
    const parts = cleaned.split(',')
    if (parts.length === 2 && parts[1].length <= 2) {
      // Provavelmente decimal BR
      cleaned = cleaned.replace(',', '.')
    } else {
      // Provavelmente milhar, remove vírgula
      cleaned = cleaned.replace(',', '')
    }
  } else if (hasDot) {
    // Só ponto: pode ser decimal "123.45" ou milhar "1.234"
    // Assume que se tem mais de 2 dígitos após ponto, é milhar
    const parts = cleaned.split('.')
    if (parts.length === 2 && parts[1].length <= 2) {
      // Provavelmente decimal
      // Mantém como está (parseFloat vai entender)
    } else {
      // Provavelmente milhar, remove ponto
      cleaned = cleaned.replace(/\./g, '')
    }
  }
  
  return parseFloat(cleaned) || 0
}

/**
 * Agrupa items de texto por linhas (tolerância de Y)
 */
function groupByLines(items: TextItem[], yTolerance: number = 2): ParsedLine[] {
  const lines: ParsedLine[] = []
  
  // Ordena por Y (de cima para baixo) e depois por X (da esquerda para direita)
  const sorted = [...items].sort((a, b) => {
    const yDiff = Math.abs(a.y - b.y)
    if (yDiff > yTolerance) {
      return a.y - b.y // Ordena por Y primeiro
    }
    return a.x - b.x // Se mesma linha, ordena por X
  })
  
  for (const item of sorted) {
    // Procura linha existente com Y similar
    let foundLine = lines.find(line => Math.abs(line.y - item.y) <= yTolerance)
    
    if (!foundLine) {
      foundLine = { y: item.y, items: [] }
      lines.push(foundLine)
    }
    
    foundLine.items.push(item)
  }
  
  // Ordena items dentro de cada linha por X
  lines.forEach(line => {
    line.items.sort((a, b) => a.x - b.x)
  })
  
  return lines
}

/**
 * Detecta posições das colunas baseado no cabeçalho
 */
function detectColumnPositions(headerLine: ParsedLine): Map<string, number[]> {
  const positions = new Map<string, number[]>()
  
  // Procura palavras-chave no cabeçalho
  const headerText = headerLine.items.map(item => item.str.toLowerCase().trim()).join(' ')
  
  // Padrões de busca para cada coluna
  const patterns = [
    { key: 'codigo', words: ['código', 'codigo', 'cód'] },
    { key: 'descricao', words: ['descrição', 'descricao', 'desc', 'serviço', 'servico', 'item'] },
    { key: 'unidade', words: ['unidade', 'un', 'und'] },
    { key: 'qtd', words: ['quantidade', 'qtd', 'qtd.', 'qtde', 'quant'] },
    { key: 'valor', words: ['valor', 'preço', 'preco', 'unitário', 'unitario', 'unit'] },
  ]
  
  for (const pattern of patterns) {
    for (const word of pattern.words) {
      const index = headerText.indexOf(word)
      if (index !== -1) {
        // Encontra o item correspondente
        let currentPos = 0
        for (const item of headerLine.items) {
          const itemStart = currentPos
          const itemEnd = currentPos + item.str.length
          if (itemStart <= index && index <= itemEnd) {
            if (!positions.has(pattern.key)) {
              positions.set(pattern.key, [])
            }
            positions.get(pattern.key)!.push(item.x)
            break
          }
          currentPos = itemEnd + 1
        }
      }
    }
  }
  
  // Se não encontrou padrões específicos, assume ordem padrão das colunas
  if (positions.size === 0 && headerLine.items.length >= 4) {
    positions.set('codigo', [headerLine.items[0]?.x || 0])
    positions.set('descricao', [headerLine.items[1]?.x || 0])
    positions.set('unidade', [headerLine.items[2]?.x || 0])
    positions.set('qtd', [headerLine.items[3]?.x || 0])
    positions.set('valor', [headerLine.items[4]?.x || headerLine.items[headerLine.items.length - 1]?.x || 0])
  }
  
  return positions
}

/**
 * Extrai valor de uma coluna baseado na posição X
 */
function extractColumnValue(line: ParsedLine, xPositions: number[], xTolerance: number = 30): string {
  if (xPositions.length === 0) return ''
  
  // Para cada posição esperada, procura o item mais próximo
  const values: string[] = []
  
  for (const xPos of xPositions) {
    // Encontra item mais próximo da posição X
    let closestItem: TextItem | null = null
    let minDistance = Infinity
    
    for (const item of line.items) {
      const distance = Math.abs(item.x - xPos)
      if (distance <= xTolerance && distance < minDistance) {
        minDistance = distance
        closestItem = item
      }
    }
    
    if (closestItem) {
      values.push(closestItem.str.trim())
    }
  }
  
  // Se encontrou múltiplos valores, junta eles
  return values.join(' ').trim()
}

/**
 * Verifica se o PDF tem texto suficiente (não é apenas imagem)
 */
function hasEnoughText(textContent: string, minChars: number = 100): boolean {
  return textContent.trim().length >= minChars
}

/**
 * Parse de um PDF para extrair linhas de orçamento
 */
export async function parseBudgetPdf(file: File): Promise<BudgetRow[]> {
  if (isDevelopment) {
    console.log('[PDF Importer] Iniciando parse do PDF:', file.name)
  }
  
  try {
    // Carrega PDF.js dinamicamente (client-side only)
    if (typeof window === 'undefined') {
      throw new Error('Importação de PDF disponível apenas no client.')
    }
    
    // Usa a versão legacy do PDF.js para melhor compatibilidade com Next.js
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
    
    if (!pdfjs || !(pdfjs as any).GlobalWorkerOptions) {
      throw new Error('PDF.js não inicializado (import inválido).')
    }
    
    // Worker via CDN compatível com a versão carregada
    const version = (pdfjs as any).version || '3.11.174'
    if (!(pdfjs as any).GlobalWorkerOptions.workerSrc) {
      (pdfjs as any).GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`
    }
    
    // Carrega o PDF
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = (pdfjs as any).getDocument({ data: arrayBuffer })
    const pdf = await loadingTask.promise
    
    if (isDevelopment) {
      console.log('[PDF Importer] PDF carregado. Páginas:', pdf.numPages)
    }
    
    const allTextItems: TextItem[] = []
    let totalTextContent = ''
    
    // Processa todas as páginas
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum)
      const textContent = await page.getTextContent()
      
      // Acumula texto para verificar se é PDF imagem
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ')
      totalTextContent += pageText
      
      // Extrai items com posições
      for (const item of textContent.items as any[]) {
        if (item.str && item.str.trim()) {
          const transform = item.transform || []
          allTextItems.push({
            str: item.str,
            x: transform[4] || 0, // tx (translação X)
            y: transform[5] || 0, // ty (translação Y)
            width: item.width || 0,
            height: item.height || 0,
          })
        }
      }
    }
    
    // Verifica se é PDF imagem (sem texto suficiente)
    if (!hasEnoughText(totalTextContent)) {
      throw new Error('PDF_IMAGEM_OCR_NECESSARIO')
    }
    
    if (isDevelopment) {
      console.log('[PDF Importer] Text items extraídos:', allTextItems.length)
    }
    
    // Agrupa por linhas
    const lines = groupByLines(allTextItems, 3)
    
    if (lines.length === 0) {
      throw new Error('Nenhuma linha encontrada no PDF')
    }
    
    if (isDevelopment) {
      console.log('[PDF Importer] Linhas agrupadas:', lines.length)
    }
    
    // Detecta cabeçalho (primeira linha que contém palavras-chave)
    let headerIndex = -1
    for (let i = 0; i < Math.min(10, lines.length); i++) {
      const lineText = lines[i].items.map(item => item.str.toLowerCase()).join(' ')
      if (
        lineText.includes('código') ||
        lineText.includes('codigo') ||
        lineText.includes('descrição') ||
        lineText.includes('descricao') ||
        lineText.includes('unidade') ||
        lineText.includes('quantidade')
      ) {
        headerIndex = i
        break
      }
    }
    
    if (headerIndex === -1) {
      // Assume primeira linha como cabeçalho
      headerIndex = 0
      if (isDevelopment) {
        console.warn('[PDF Importer] Cabeçalho não detectado, usando primeira linha')
      }
    }
    
    const headerLine = lines[headerIndex]
    const columnPositions = detectColumnPositions(headerLine)
    
    if (isDevelopment) {
      console.log('[PDF Importer] Posições das colunas detectadas:', Object.fromEntries(columnPositions))
    }
    
    // Processa linhas de dados (após o cabeçalho)
    const rows: BudgetRow[] = []
    const rejectedRows: { line: number; reason: string }[] = []
    
    for (let i = headerIndex + 1; i < lines.length; i++) {
      const line = lines[i]
      const lineText = line.items.map(item => item.str).join(' ').trim()
      
      // Pula linhas vazias ou que parecem ser rodapé/cabeçalho
      if (!lineText || lineText.length < 3) continue
      
      // Pula linhas que parecem ser totais/sumários
      const lowerText = lineText.toLowerCase()
      if (
        lowerText.includes('total') ||
        lowerText.includes('soma') ||
        lowerText.includes('subtotal') ||
        lowerText.startsWith('página') ||
        lowerText.startsWith('pagina')
      ) {
        continue
      }
      
      try {
        // Extrai valores de cada coluna
        let codigo = extractColumnValue(
          line,
          columnPositions.get('codigo') || [],
          40
        ).trim()
        
        let descricao = extractColumnValue(
          line,
          columnPositions.get('descricao') || [],
          50
        ).trim()
        
        let unidade = extractColumnValue(
          line,
          columnPositions.get('unidade') || [],
          30
        ).trim()
        
        let qtdStr = extractColumnValue(
          line,
          columnPositions.get('qtd') || [],
          40
        ).trim()
        
        let valorStr = extractColumnValue(
          line,
          columnPositions.get('valor') || [],
          40
        ).trim()
        
        // Fallback: se não encontrou valores usando posições, tenta ordem sequencial
        if (!descricao && line.items.length >= 2) {
          codigo = line.items[0]?.str.trim() || ''
          descricao = line.items[1]?.str.trim() || ''
          unidade = line.items[2]?.str.trim() || ''
          qtdStr = line.items[3]?.str.trim() || ''
          valorStr = line.items[4]?.str.trim() || line.items[line.items.length - 1]?.str.trim() || ''
        }
        
        // Se não tem descrição, pula a linha
        if (!descricao || descricao.length < 3) {
          rejectedRows.push({ line: i + 1, reason: 'Descrição vazia ou muito curta' })
          continue
        }
        
        // Parse números
        const qtd_contratada = parseBrazilianNumber(qtdStr)
        const valor_unitario = parseBrazilianNumber(valorStr)
        
        // Validação básica: deve ter pelo menos descrição e algum valor
        if (qtd_contratada === 0 && valor_unitario === 0) {
          rejectedRows.push({ line: i + 1, reason: 'Quantidade e valor unitário ambos zero' })
          continue
        }
        
        rows.push({
          codigo: codigo || '',
          descricao,
          unidade: unidade || '',
          qtd_contratada: qtd_contratada || 0,
          valor_unitario: valor_unitario || 0,
        })
      } catch (error) {
        rejectedRows.push({
          line: i + 1,
          reason: error instanceof Error ? error.message : 'Erro desconhecido',
        })
        if (isDevelopment) {
          console.warn(`[PDF Importer] Erro ao processar linha ${i + 1}:`, error)
        }
      }
    }
    
    if (isDevelopment) {
      console.log('[PDF Importer] Linhas processadas com sucesso:', rows.length)
      if (rejectedRows.length > 0) {
        console.warn('[PDF Importer] Linhas rejeitadas:', rejectedRows)
      }
    }
    
    if (rows.length === 0) {
      throw new Error('Nenhum item válido encontrado no PDF. Verifique se o PDF contém uma tabela com as colunas: Código, Descrição, Unidade, Quantidade, Valor Unitário.')
    }
    
    // Armazena rejeições para possível exibição ao usuário
    ;(rows as any).__rejectedRows = rejectedRows
    
    return rows
  } catch (error) {
    if (error instanceof Error && error.message === 'PDF_IMAGEM_OCR_NECESSARIO') {
      throw new Error('PDF imagem: OCR necessário. Este PDF parece ser uma imagem escaneada. Por favor, use um PDF com texto selecionável ou converta para CSV/Excel.')
    }
    
    if (isDevelopment) {
      console.error('[PDF Importer] Erro ao processar PDF:', error)
    }
    
    throw error
  }
}

