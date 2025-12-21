'use client'

import { useEffect, useState } from 'react'
import { ItemMedicao } from '../lib/types'

export interface OrcamentoBDI {
  valorContratadoSemBDI: number
  percentualBDI: number
  valorBDI: number
  valorTotalComBDI: number
}

interface PlanilhaImportProps {
  onImport: (itens: ItemMedicao[]) => void
  onOrcamentoBDI?: (orcamento: OrcamentoBDI) => void // Callback para valores de BDI do cabeçalho
  modoMedicao?: 'sintetico' | 'analitico'
  tipoOrcamento?: 'sintetico' | 'analitico' // Mantido para compatibilidade
  formaCalculo?: 'percentual' | 'fixo' // Mantido para compatibilidade
}

interface ImportResult {
  success: boolean
  imported: number
  rejected: number
  rejectedDetails?: Array<{ line: number; reason: string }>
  error?: string
  fileType?: string
}

export default function PlanilhaImport({ onImport, onOrcamentoBDI, modoMedicao, tipoOrcamento, formaCalculo }: PlanilhaImportProps) {
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)

  useEffect(() => {
    if (importResult?.success) {
      const timer = setTimeout(() => {
        setImportResult(null)
      }, 8000)

      return () => clearTimeout(timer)
    }
  }, [importResult])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Limpa resultado anterior
    setImportResult(null)
    setIsImporting(true)

    try {
      const fileType = file.name.split('.').pop()?.toLowerCase()

      if (fileType === 'csv') {
        await handleCSVImport(file)
      } else if (fileType === 'xlsx' || fileType === 'xls') {
        await handleExcelImport(file)
      } else {
        setImportResult({
          success: false,
          imported: 0,
          rejected: 0,
          error: 'Formato não suportado! Use apenas CSV ou Excel (XLSX).',
          fileType: fileType?.toUpperCase() || 'DESCONHECIDO',
        })
        setIsImporting(false)
      }
    } catch (error) {
      console.error('Erro ao importar planilha:', error)
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido'
      setImportResult({
        success: false,
        imported: 0,
        rejected: 0,
        error: errorMessage,
      })
      setIsImporting(false)
    }
  }

  const handleCSVImport = async (file: File) => {
    try {
      const text = await file.text()
      // Detecta o separador (vírgula ou ponto e vírgula)
      const firstLine = text.split('\n')[0]
      const separator = firstLine.includes(';') ? ';' : ','
      
      const lines = text.split('\n').filter((line) => line.trim())
      
      if (lines.length === 0) {
        setImportResult({
          success: false,
          imported: 0,
          rejected: 0,
          error: 'Arquivo CSV vazio ou inválido.',
          fileType: 'CSV',
        })
        setIsImporting(false)
        return
      }
      
      // Detecta cabeçalho procurando por palavras-chave
      let startIndex = 0
      const headerLine = lines[0]?.toLowerCase() || ''
      let hasHeader = false
      
      // Verifica se tem cabeçalho e valida colunas obrigatórias
      const headerColumns: string[] = []
      if (headerLine.includes('código') || headerLine.includes('codigo') || 
          headerLine.includes('descrição') || headerLine.includes('descricao') ||
          headerLine.includes('unidade') || headerLine.includes('quantidade')) {
        hasHeader = true
        startIndex = 1
        
        // Parse do cabeçalho
        let currentCol = ''
        let inQuotes = false
        for (let j = 0; j < lines[0].length; j++) {
          const char = lines[0][j]
          if (char === '"') {
            inQuotes = !inQuotes
          } else if (char === separator && !inQuotes) {
            headerColumns.push(currentCol.trim().toLowerCase())
            currentCol = ''
          } else {
            currentCol += char
          }
        }
        headerColumns.push(currentCol.trim().toLowerCase())
        
        // Valida colunas obrigatórias no cabeçalho
        const requiredColumns = ['código', 'codigo', 'descrição', 'descricao', 'unidade', 'quantidade contratada', 'quantidadecontratada', 'valor unitário', 'valorunitario', 'valor unitario']
        const headerLower = headerColumns.join(' ')
        const hasCodigo = headerLower.includes('código') || headerLower.includes('codigo')
        const hasDescricao = headerLower.includes('descrição') || headerLower.includes('descricao')
        const hasUnidade = headerLower.includes('unidade')
        const hasQuantidade = headerLower.includes('quantidade')
        const hasValor = headerLower.includes('valor')
        
        if (!hasCodigo || !hasDescricao || !hasUnidade || !hasQuantidade || !hasValor) {
          setImportResult({
            success: false,
            imported: 0,
            rejected: 0,
            error: 'Colunas obrigatórias ausentes! A planilha deve conter: Código, Descrição, Unidade, Quantidade Contratada e Valor Unitário.',
            fileType: 'CSV',
          })
          setIsImporting(false)
          return
        }
      }
      
      const itens: ItemMedicao[] = []
      const rejected: Array<{ line: number; reason: string }> = []
      
      for (let i = startIndex; i < lines.length; i++) {
        // Remove aspas e divide pelo separador
        const line = lines[i].trim()
        if (!line) continue
        
        // Trata CSV com aspas corretamente
        const columns: string[] = []
        let currentCol = ''
        let inQuotes = false
        
        for (let j = 0; j < line.length; j++) {
          const char = line[j]
          if (char === '"') {
            inQuotes = !inQuotes
          } else if (char === separator && !inQuotes) {
            columns.push(currentCol.trim())
            currentCol = ''
          } else {
            currentCol += char
          }
        }
        columns.push(currentCol.trim())
        
        // Mapeia colunas: Código, Descrição, Unidade, Quantidade Contratada, Valor Unitário
        if (columns.length < 3) {
          rejected.push({ line: i + 1, reason: 'Número insuficiente de colunas' })
          continue
        }
        
        const codigo = (columns[0] || '').replace(/"/g, '').trim()
        const descricao = (columns[1] || '').replace(/"/g, '').trim()
        const unidade = (columns[2] || '').replace(/"/g, '').trim()
        
        // Tenta encontrar quantidade e valor unitário (podem estar em diferentes posições)
        let quantidadeContratada = 0
        let valorUnitario = 0
        
        // Procura por números nas colunas restantes
        for (let j = 3; j < columns.length; j++) {
          const value = (columns[j] || '').replace(/"/g, '').replace(/\./g, '').replace(',', '.').trim()
          const numValue = parseFloat(value)
          if (!isNaN(numValue) && numValue > 0) {
            if (quantidadeContratada === 0) {
              quantidadeContratada = numValue
            } else if (valorUnitario === 0) {
              valorUnitario = numValue
            }
          }
        }
        
        // Se não encontrou, tenta nas primeiras colunas também
        if (quantidadeContratada === 0 && columns.length >= 4) {
          const qtdStr = (columns[3] || '').replace(/"/g, '').replace(/\./g, '').replace(',', '.').trim()
          quantidadeContratada = parseFloat(qtdStr) || 0
        }
        if (valorUnitario === 0 && columns.length >= 5) {
          const valorStr = (columns[4] || '').replace(/"/g, '').replace(/\./g, '').replace(',', '.').trim()
          valorUnitario = parseFloat(valorStr) || 0
        }
        
        // Validação: descrição é obrigatória
        if (!descricao) {
          rejected.push({ line: i + 1, reason: 'Descrição vazia' })
          continue
        }
        
        // Calcula total do item (da planilha - NÃO RECALCULAR)
        const totalDoItem = quantidadeContratada * valorUnitario
        
        // Tenta encontrar peso percentual (se existir na planilha)
        let pesoPercentual: number | undefined = undefined
        if (columns.length >= 6) {
          const pesoStr = (columns[5] || '').replace(/"/g, '').replace(/\./g, '').replace(',', '.').trim()
          const peso = parseFloat(pesoStr)
          if (!isNaN(peso) && peso > 0) {
            pesoPercentual = peso
          }
        }
        
        itens.push({
          id: `item-${Date.now()}-${i}`,
          codigoServico: codigo,
          descricao,
          unidade: unidade || '-',
          quantidadeContratada,
          quantidadeExecutadaPeriodo: 0, // Zerado - será preenchido na medição
          quantidadeAcumulada: 0,
          percentualAvancoFisico: 0, // Zerado - será preenchido na medição
          valorUnitario, // Da planilha - NÃO RECALCULAR
          totalDoItem, // Da planilha - NÃO RECALCULAR
          pesoPercentual, // Da planilha - NÃO RECALCULAR (se existir)
          valorExecutadoPeriodo: 0, // Zerado - será calculado na medição
          valorAcumulado: 0,
          saldoContratual: totalDoItem, // Inicialmente igual ao total do item
        })
      }
      
      if (itens.length > 0) {
        onImport(itens)
        setImportResult({
          success: true,
          imported: itens.length,
          rejected: rejected.length,
          rejectedDetails: rejected.length > 0 ? rejected : undefined,
          fileType: 'CSV',
        })
      } else {
        setImportResult({
          success: false,
          imported: 0,
          rejected: rejected.length,
          rejectedDetails: rejected,
          error: 'Nenhum item válido encontrado na planilha.',
          fileType: 'CSV',
        })
      }
    } catch (error) {
      setImportResult({
        success: false,
        imported: 0,
        rejected: 0,
        error: error instanceof Error ? error.message : 'Erro ao processar arquivo CSV',
        fileType: 'CSV',
      })
    } finally {
      setIsImporting(false)
    }
  }

  // Função para extrair valores de BDI do cabeçalho Excel
  const extrairBDIDoCabecalhoExcel = (data: any[][]): OrcamentoBDI | null => {
    // Procura nas primeiras 10 linhas por valores de BDI
    for (let i = 0; i < Math.min(10, data.length); i++) {
      const row = data[i] || []
      const rowLower = row.map((cell: any) => String(cell).toLowerCase()).join(' ')
      
      let valorSemBDI = 0
      let percentualBDI = 0
      let valorBDI = 0
      let valorTotal = 0
      
      // Procura valores nas células
      for (let j = 0; j < row.length - 1; j++) {
        const cell = String(row[j] || '').toLowerCase()
        const nextCell = row[j + 1]
        
        // Detecta valor sem BDI
        if ((/valor.*contratado.*sem.*bdi/i.test(cell) || /valor.*sem.*bdi/i.test(cell) || /valor.*base/i.test(cell)) && nextCell) {
          const valor = parseFloat(String(nextCell).replace(/\./g, '').replace(',', '.')) || 0
          if (valor > 0) valorSemBDI = valor
        }
        
        // Detecta percentual BDI
        if ((/percentual.*bdi/i.test(cell) || /bdi.*%/i.test(cell)) && nextCell) {
          const valor = parseFloat(String(nextCell).replace(/\./g, '').replace(',', '.')) || 0
          if (valor > 0) percentualBDI = valor
        }
        
        // Detecta valor BDI
        if (/valor.*bdi/i.test(cell) && nextCell && !/percentual/i.test(cell)) {
          const valor = parseFloat(String(nextCell).replace(/\./g, '').replace(',', '.')) || 0
          if (valor > 0) valorBDI = valor
        }
        
        // Detecta valor total
        if ((/valor.*total.*com.*bdi/i.test(cell) || /valor.*total/i.test(cell)) && nextCell) {
          const valor = parseFloat(String(nextCell).replace(/\./g, '').replace(',', '.')) || 0
          if (valor > 0) valorTotal = valor
        }
      }
      
      // Se encontrou valores, calcula os que faltam
      if (valorSemBDI > 0 || valorTotal > 0) {
        if (valorSemBDI > 0 && percentualBDI > 0) {
          valorBDI = (valorSemBDI * percentualBDI) / 100
          valorTotal = valorSemBDI + valorBDI
        } else if (valorSemBDI > 0 && valorBDI > 0) {
          percentualBDI = (valorBDI / valorSemBDI) * 100
          valorTotal = valorSemBDI + valorBDI
        } else if (valorTotal > 0 && percentualBDI > 0) {
          valorSemBDI = valorTotal / (1 + percentualBDI / 100)
          valorBDI = valorTotal - valorSemBDI
        } else if (valorTotal > 0 && valorBDI > 0) {
          valorSemBDI = valorTotal - valorBDI
          percentualBDI = valorSemBDI > 0 ? (valorBDI / valorSemBDI) * 100 : 0
        }
        
        if (valorTotal > 0) {
          return {
            valorContratadoSemBDI: valorSemBDI,
            percentualBDI,
            valorBDI,
            valorTotalComBDI: valorTotal,
          }
        }
      }
    }
    return null
  }

  const handleExcelImport = async (file: File) => {
    try {
      // Importa XLSX dinamicamente para evitar problemas com SSR
      const XLSXModule = await import('xlsx')
      const XLSX = XLSXModule.default || XLSXModule
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: 'array' })
      
      // OPÇÃO A: Procura por aba separada de cabeçalho (recomendada)
      // Procura por abas com nomes relacionados a cabeçalho/contrato/BDI
      const cabecalhoSheetNames = workbook.SheetNames.filter(name => {
        const nameLower = name.toLowerCase()
        return nameLower.includes('cabeçalho') || 
               nameLower.includes('cabecalho') || 
               nameLower.includes('contrato') || 
               nameLower.includes('bdi') ||
               nameLower.includes('resumo') ||
               nameLower.includes('dados')
      })
      
      // Se encontrou aba de cabeçalho, extrai valores de lá
      if (cabecalhoSheetNames.length > 0) {
        const cabecalhoSheet = workbook.Sheets[cabecalhoSheetNames[0]]
        const cabecalhoData = XLSX.utils.sheet_to_json(cabecalhoSheet, { 
          header: 1,
          defval: '',
          raw: false 
        }) as any[][]
        
        const orcamentoBDI = extrairBDIDoCabecalhoExcel(cabecalhoData)
        if (orcamentoBDI && onOrcamentoBDI) {
          onOrcamentoBDI(orcamentoBDI)
        }
      }
      
      // Pega a primeira planilha (ou planilha de itens)
      // Se não houver aba de cabeçalho, procura na primeira aba
      const itensSheetName = cabecalhoSheetNames.length > 0 
        ? workbook.SheetNames.find(name => !cabecalhoSheetNames.includes(name)) || workbook.SheetNames[0]
        : workbook.SheetNames[0]
      
      const worksheet = workbook.Sheets[itensSheetName]
      
      // Converte para JSON
      const data = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: '',
        raw: false 
      }) as any[][]
      
      if (!data || data.length === 0) {
        setImportResult({
          success: false,
          imported: 0,
          rejected: 0,
          error: 'Planilha vazia ou inválida.',
          fileType: 'Excel',
        })
        setIsImporting(false)
        return
      }
      
      // Se não encontrou aba de cabeçalho, tenta extrair da primeira aba
      if (cabecalhoSheetNames.length === 0) {
        const orcamentoBDI = extrairBDIDoCabecalhoExcel(data)
        if (orcamentoBDI && onOrcamentoBDI) {
          onOrcamentoBDI(orcamentoBDI)
        }
      }
      
      // Detecta cabeçalho
      let startIndex = 0
      const firstRow = data[0] || []
      const firstRowLower = firstRow.map((cell: any) => String(cell).toLowerCase()).join(' ')
      if (firstRowLower.includes('código') || firstRowLower.includes('codigo') || 
          firstRowLower.includes('descrição') || firstRowLower.includes('descricao') ||
          firstRowLower.includes('unidade') || firstRowLower.includes('quantidade')) {
        startIndex = 1
      }
      
      // Mapeia colunas: procura por índices baseado no cabeçalho ou assume ordem padrão
      let codigoIndex = 0
      let descricaoIndex = 1
      let unidadeIndex = 2
      let quantidadeIndex = 3
      let valorIndex = 4
      
      if (startIndex === 1 && firstRow.length > 0) {
        // Valida colunas obrigatórias no cabeçalho
        const headerLower = firstRow.map((cell: any) => String(cell).toLowerCase()).join(' ')
        const hasCodigo = headerLower.includes('código') || headerLower.includes('codigo')
        const hasDescricao = headerLower.includes('descrição') || headerLower.includes('descricao')
        const hasUnidade = headerLower.includes('unidade')
        const hasQuantidade = headerLower.includes('quantidade')
        const hasValor = headerLower.includes('valor')
        
        if (!hasCodigo || !hasDescricao || !hasUnidade || !hasQuantidade || !hasValor) {
          setImportResult({
            success: false,
            imported: 0,
            rejected: 0,
            error: 'Colunas obrigatórias ausentes! A planilha deve conter: Código, Descrição, Unidade, Quantidade Contratada e Valor Unitário.',
            fileType: 'Excel',
          })
          setIsImporting(false)
          return
        }
        
        // Tenta mapear colunas pelo cabeçalho
        firstRow.forEach((cell: any, index: number) => {
          const cellLower = String(cell).toLowerCase()
          if (cellLower.includes('código') || cellLower.includes('codigo')) codigoIndex = index
          else if (cellLower.includes('descrição') || cellLower.includes('descricao')) descricaoIndex = index
          else if (cellLower.includes('unidade')) unidadeIndex = index
          else if (cellLower.includes('quantidade')) quantidadeIndex = index
          else if (cellLower.includes('valor') || cellLower.includes('unitário') || cellLower.includes('unitario')) valorIndex = index
        })
      }
      
      const itens: ItemMedicao[] = []
      const rejected: Array<{ line: number; reason: string }> = []
      
      for (let i = startIndex; i < data.length; i++) {
        const row = data[i] || []
        
        if (row.length === 0 || row.every((cell: any) => !cell || String(cell).trim() === '')) {
          continue // Linha vazia
        }
        
        const codigo = String(row[codigoIndex] || '').trim()
        const descricao = String(row[descricaoIndex] || '').trim()
        const unidade = String(row[unidadeIndex] || '').trim()
        
        // Converte valores numéricos (trata vírgula como separador decimal)
        const quantidadeStr = String(row[quantidadeIndex] || '0').replace(/\./g, '').replace(',', '.').trim()
        const valorStr = String(row[valorIndex] || '0').replace(/\./g, '').replace(',', '.').trim()
        
        const quantidadeContratada = parseFloat(quantidadeStr) || 0
        const valorUnitario = parseFloat(valorStr) || 0
        
        // Validações obrigatórias
        if (!codigo) {
          rejected.push({ line: i + 1, reason: 'Código ausente ou vazio' })
          continue
        }
        if (!descricao) {
          rejected.push({ line: i + 1, reason: 'Descrição ausente ou vazia' })
          continue
        }
        if (!unidade) {
          rejected.push({ line: i + 1, reason: 'Unidade ausente ou vazia' })
          continue
        }
        if (quantidadeContratada <= 0) {
          rejected.push({ line: i + 1, reason: 'Quantidade Contratada deve ser maior que zero' })
          continue
        }
        if (valorUnitario < 0) {
          rejected.push({ line: i + 1, reason: 'Valor Unitário não pode ser negativo' })
          continue
        }
        
        // Calcula total do item (da planilha - NÃO RECALCULAR)
        const totalDoItem = quantidadeContratada * valorUnitario
        
        // Tenta encontrar peso percentual (se existir na planilha)
        let pesoPercentual: number | undefined = undefined
        if (row.length > valorIndex + 1) {
          const pesoStr = String(row[valorIndex + 1] || '0').replace(/\./g, '').replace(',', '.').trim()
          const peso = parseFloat(pesoStr)
          if (!isNaN(peso) && peso > 0 && peso <= 100) {
            pesoPercentual = peso
          }
        }
        
        itens.push({
          id: `item-${Date.now()}-${i}`,
          codigoServico: codigo,
          descricao,
          unidade: unidade,
          quantidadeContratada,
          quantidadeExecutadaPeriodo: 0, // Zerado - será preenchido na medição
          quantidadeAcumulada: 0,
          percentualAvancoFisico: 0, // Zerado - será preenchido na medição
          valorUnitario, // Da planilha - NÃO RECALCULAR
          totalDoItem, // Da planilha - NÃO RECALCULAR
          pesoPercentual, // Da planilha - NÃO RECALCULAR (se existir)
          valorExecutadoPeriodo: 0, // Zerado - será calculado na medição
          valorAcumulado: 0,
          saldoContratual: totalDoItem, // Inicialmente igual ao total do item
        })
      }
      
      if (itens.length > 0) {
        onImport(itens)
        setImportResult({
          success: true,
          imported: itens.length,
          rejected: rejected.length,
          rejectedDetails: rejected.length > 0 ? rejected : undefined,
          fileType: 'Excel',
        })
      } else {
        setImportResult({
          success: false,
          imported: 0,
          rejected: rejected.length,
          rejectedDetails: rejected,
          error: 'Nenhum item válido encontrado na planilha.',
          fileType: 'Excel',
        })
      }
    } catch (error) {
      console.error('Erro ao importar Excel:', error)
      setImportResult({
        success: false,
        imported: 0,
        rejected: 0,
        error: error instanceof Error ? error.message : 'Erro ao processar arquivo Excel',
        fileType: 'Excel',
      })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div
      style={{
        padding: '20px',
        backgroundColor: '#020617',
        border: '1px solid #1e293b',
        borderRadius: '8px',
        marginBottom: '24px',
      }}
    >
      <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
        📥 Importar / Carregar Planilha
      </h3>
      <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
        Importe uma planilha com os dados do orçamento. Formatos aceitos: CSV, Excel (XLSX).
        <br />
        <strong>Colunas esperadas:</strong> Código, Descrição, Unidade, Quantidade Contratada, Valor Unitário
      </p>
      
      <label
        style={{
          display: 'inline-block',
          padding: '12px 24px',
          backgroundColor: '#3b82f6',
          color: '#ffffff',
          border: 'none',
          borderRadius: '6px',
          fontSize: '14px',
          fontWeight: 'bold',
          cursor: isImporting ? 'not-allowed' : 'pointer',
          opacity: isImporting ? 0.5 : 1,
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => {
          if (!isImporting) {
            e.currentTarget.style.backgroundColor = '#2563eb'
          }
        }}
        onMouseLeave={(e) => {
          if (!isImporting) {
            e.currentTarget.style.backgroundColor = '#3b82f6'
          }
        }}
      >
        {isImporting ? '⏳ Processando...' : '📄 Importar / Carregar Planilha'}
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileUpload}
          disabled={isImporting}
          style={{ display: 'none' }}
        />
      </label>
      
      {isImporting && (
        <div style={{ marginTop: '12px', color: '#94a3b8', fontSize: '12px' }}>
          ⏳ Processando arquivo... Por favor, aguarde.
        </div>
      )}

      {/* Resumo da Importação */}
      {importResult && !isImporting && (
        <div
          style={{
            marginTop: '16px',
            padding: '16px',
            backgroundColor: importResult.success ? '#1e3a2f' : '#7f1d1d',
            border: `1px solid ${importResult.success ? '#22c55e' : '#dc2626'}`,
            borderRadius: '6px',
          }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: importResult.rejected > 0 || importResult.error ? '12px' : '0',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>
                {importResult.success ? '✅' : '❌'}
              </span>
              <span style={{ 
                color: importResult.success ? '#22c55e' : '#fca5a5',
                fontSize: '14px',
                fontWeight: 'bold',
              }}>
                {importResult.success 
                  ? `Importação concluída (${importResult.fileType})`
                  : `Erro na importação (${importResult.fileType})`
                }
              </span>
            </div>
            {importResult.success && (
              <button
                onClick={() => setImportResult(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontSize: '18px',
                  padding: '0',
                  lineHeight: '1',
                }}
                title="Fechar"
              >
                ×
              </button>
            )}
          </div>

          {importResult.success ? (
            <div style={{ color: '#94a3b8', fontSize: '12px' }}>
              <div style={{ marginBottom: '4px' }}>
                ✅ <strong>{importResult.imported}</strong> itens importados com sucesso
              </div>
              {importResult.rejected > 0 && (
                <div style={{ marginTop: '8px', color: '#fcd34d' }}>
                  ⚠️ <strong>{importResult.rejected}</strong> linha(s) rejeitada(s)
                  {process.env.NODE_ENV === 'development' && importResult.rejectedDetails && (
                    <details style={{ marginTop: '4px', marginLeft: '20px' }}>
                      <summary style={{ cursor: 'pointer', fontSize: '11px' }}>
                        Ver detalhes (dev)
                      </summary>
                      <pre style={{ 
                        fontSize: '10px', 
                        overflow: 'auto', 
                        maxHeight: '100px',
                        marginTop: '4px',
                      }}>
                        {JSON.stringify(importResult.rejectedDetails, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: '#fca5a5', fontSize: '12px' }}>
              {importResult.error || 'Erro desconhecido ao processar o arquivo.'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

