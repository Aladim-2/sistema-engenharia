// Serviço centralizado de importação - GARANTE DADOS COMPLETOS

import { ItemMedicao } from '../types'

export interface ImportResult {
  success: boolean
  itens?: ItemMedicao[]
  orcamento?: {
    valorContratadoSemBDI: number
    percentualBDI: number
    valorBDI: number
    valorTotalComBDI: number
  }
  errors?: string[]
  warnings?: string[]
}

// Validar planilha importada
export function validarPlanilhaImportada(itens: ItemMedicao[], orcamento?: any): { valido: boolean; erros: string[] } {
  const erros: string[] = []

  if (!itens || itens.length === 0) {
    erros.push('Planilha não contém itens')
  }

  // Validar campos obrigatórios em cada item
  itens.forEach((item, index) => {
    if (!item.codigoServico) {
      erros.push(`Item ${index + 1}: Código ausente`)
    }
    if (!item.descricao) {
      erros.push(`Item ${index + 1}: Descrição ausente`)
    }
    if (item.quantidadeContratada <= 0) {
      erros.push(`Item ${index + 1}: Quantidade contratada inválida`)
    }
    if (item.valorUnitario <= 0) {
      erros.push(`Item ${index + 1}: Valor unitário inválido`)
    }
  })

  // Validar orçamento se fornecido
  if (orcamento) {
    if (orcamento.valorContratadoSemBDI <= 0) {
      erros.push('Valor contratado sem BDI inválido')
    }
    if (orcamento.valorTotalComBDI <= 0) {
      erros.push('Valor total com BDI inválido')
    }
  }

  return {
    valido: erros.length === 0,
    erros,
  }
}

// Importar Excel (real)
export async function importarExcel(file: File): Promise<ImportResult> {
  try {
    // Importar biblioteca xlsx dinamicamente
    const XLSX = await import('xlsx')
    
    const arrayBuffer = await file.arrayBuffer()
    const workbook = XLSX.read(arrayBuffer, { type: 'array' })
    
    const primeiraAba = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[primeiraAba]
    const dados = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

    if (!dados || dados.length < 2) {
      return {
        success: false,
        errors: ['Planilha vazia ou inválida'],
      }
    }

    // Processar cabeçalho (primeiras linhas)
    const orcamento = extrairOrcamentoDoCabecalho(dados)
    
    // Processar itens
    const itens: ItemMedicao[] = []
    const headerRow = dados[0] || []
    
    for (let i = 1; i < dados.length; i++) {
      const row = dados[i] || []
      if (row.length === 0) continue

      const item: ItemMedicao = {
        id: `item-${Date.now()}-${i}`,
        codigoServico: String(row[0] || '').trim(),
        descricao: String(row[1] || '').trim(),
        unidade: String(row[2] || '').trim(),
        quantidadeContratada: parseFloat(String(row[3] || 0)) || 0,
        quantidadeExecutadaPeriodo: 0,
        quantidadeAcumulada: 0,
        percentualAvancoFisico: 0,
        valorUnitario: parseFloat(String(row[4] || 0)) || 0,
        totalDoItem: parseFloat(String(row[5] || 0)) || parseFloat(String(row[3] || 0)) * parseFloat(String(row[4] || 0)),
        valorExecutadoPeriodo: 0,
        valorAcumulado: 0,
        saldoContratual: 0,
      }

      if (item.codigoServico && item.descricao) {
        itens.push(item)
      }
    }

    // Validar
    const validacao = validarPlanilhaImportada(itens, orcamento)
    if (!validacao.valido) {
      return {
        success: false,
        errors: validacao.erros,
      }
    }

    return {
      success: true,
      itens,
      orcamento,
    }
  } catch (error) {
    console.error('Erro ao importar Excel:', error)
    return {
      success: false,
      errors: ['Erro ao processar arquivo Excel'],
    }
  }
}

function extrairOrcamentoDoCabecalho(dados: any[][]): any {
  // Procurar nas primeiras 10 linhas
  for (let i = 0; i < Math.min(10, dados.length); i++) {
    const row = dados[i] || []
    
    let valorSemBDI = 0
    let percentualBDI = 0
    let valorBDI = 0
    let valorTotal = 0
    
    for (let j = 0; j < row.length - 1; j++) {
      const cell = String(row[j] || '').toLowerCase()
      const nextCell = row[j + 1]
      
      if ((/valor.*contratado.*sem.*bdi/i.test(cell) || /valor.*sem.*bdi/i.test(cell)) && nextCell) {
        valorSemBDI = parseFloat(String(nextCell).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0
      }
      if ((/percentual.*bdi/i.test(cell) || /bdi.*%/i.test(cell)) && nextCell) {
        percentualBDI = parseFloat(String(nextCell).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0
      }
      if (/valor.*bdi/i.test(cell) && nextCell && !/percentual/i.test(cell)) {
        valorBDI = parseFloat(String(nextCell).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0
      }
      if ((/valor.*total.*com.*bdi/i.test(cell) || /valor.*total/i.test(cell)) && nextCell) {
        valorTotal = parseFloat(String(nextCell).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0
      }
    }
    
    if (valorSemBDI > 0 || valorTotal > 0) {
      return {
        valorContratadoSemBDI: valorSemBDI,
        percentualBDI,
        valorBDI,
        valorTotalComBDI: valorTotal,
      }
    }
  }
  
  return undefined
}

// Importar CSV (real)
export async function importarCSV(file: File): Promise<ImportResult> {
  try {
    const text = await file.text()
    const lines = text.split('\n').filter((line) => line.trim())
    
    if (lines.length < 2) {
      return {
        success: false,
        errors: ['Arquivo CSV vazio ou inválido'],
      }
    }

    const header = lines[0].split(/[,;]/).map((h) => h.trim())
    const itens: ItemMedicao[] = []

    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(/[,;]/).map((c) => c.trim().replace(/"/g, ''))
      
      if (columns.length < 3) continue

      const item: ItemMedicao = {
        id: `item-${Date.now()}-${i}`,
        codigoServico: columns[0] || '',
        descricao: columns[1] || '',
        unidade: columns[2] || '',
        quantidadeContratada: parseFloat(columns[3]?.replace(/\./g, '').replace(',', '.') || '0') || 0,
        quantidadeExecutadaPeriodo: 0,
        quantidadeAcumulada: 0,
        percentualAvancoFisico: 0,
        valorUnitario: parseFloat(columns[4]?.replace(/\./g, '').replace(',', '.') || '0') || 0,
        totalDoItem: parseFloat(columns[5]?.replace(/\./g, '').replace(',', '.') || '0') || parseFloat(columns[3]?.replace(/\./g, '').replace(',', '.') || '0') * parseFloat(columns[4]?.replace(/\./g, '').replace(',', '.') || '0'),
        valorExecutadoPeriodo: 0,
        valorAcumulado: 0,
        saldoContratual: 0,
      }

      if (item.codigoServico && item.descricao) {
        itens.push(item)
      }
    }

    const validacao = validarPlanilhaImportada(itens)
    if (!validacao.valido) {
      return {
        success: false,
        errors: validacao.erros,
      }
    }

    return {
      success: true,
      itens,
    }
  } catch (error) {
    console.error('Erro ao importar CSV:', error)
    return {
      success: false,
      errors: ['Erro ao processar arquivo CSV'],
    }
  }
}




