// Gerador de PDF para Planilha Analítica/Sintética do Boletim de Medição

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { ItemMedicao } from './types'

interface PlanilhaPDFOptions {
  obra: {
    nome: string
    unidade: string
    local?: string
  }
  medicao: {
    numero: string
    tipo: string
    competencia: string
    periodoInicio: string
    periodoFim: string
    numeroContrato?: string
    itens: ItemMedicao[]
    modoMedicao: 'analitico' | 'sintetico'
    formaCalculo: 'percentual' | 'fixo'
    valorContratadoGlobal: number
    valorROO: number
    valorMedicaoBase: number
    percentualDIB: string
    totalComDIB: number
    // Cabeçalho do Orçamento (BDI)
    orcamento?: {
      valorContratadoSemBDI: number
      percentualBDI: number
      valorBDI: number
      valorTotalComBDI: number
    }
  }
}

// Helper para formatar moeda brasileira
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// Helper para formatar número brasileiro
const formatNumber = (value: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function generatePlanilhaAnaliticaPDF({ obra, medicao }: PlanilhaPDFOptions): void {
  const doc = new jsPDF('portrait', 'mm', 'a4') // A4 retrato

  // Margens
  const marginTop = 25
  const marginBottom = 25
  const marginLeft = 15
  const marginRight = 15
  const pageWidth = 210 // A4 retrato
  const pageHeight = 297
  const contentWidth = pageWidth - marginLeft - marginRight

  let yPosition = marginTop

  // Cabeçalho
  doc.setFillColor(30, 58, 138)
  doc.rect(marginLeft, 10, 20, 15, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10)
  doc.text('LOGO', marginLeft + 10, 20, { align: 'center' })

  doc.setTextColor(0, 0, 0)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text(obra?.unidade || 'ÓRGÃO GESTOR', marginLeft + 25, 18)

  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.5)
  doc.line(marginLeft, 28, pageWidth - marginRight, 28)

  // Título
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(
    'Boletim de Medição',
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  )
  yPosition += 10

  // Informações da medição
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`Obra: ${obra?.nome || 'N/A'}`, marginLeft, yPosition)
  doc.text(`Medição Nº: ${medicao.numero}`, pageWidth - marginRight, yPosition, { align: 'right' })
  yPosition += 5
  doc.text(`Competência: ${medicao.competencia}`, marginLeft, yPosition)
  doc.text(
    `Período: ${new Date(medicao.periodoInicio).toLocaleDateString('pt-BR')} a ${new Date(medicao.periodoFim).toLocaleDateString('pt-BR')}`,
    pageWidth - marginRight,
    yPosition,
    { align: 'right' }
  )
  yPosition += 5
  if (medicao.numeroContrato) {
    doc.text(`Contrato: ${medicao.numeroContrato}`, marginLeft, yPosition)
  }
  yPosition += 8

  // Linha divisória
  doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition)
  yPosition += 8

  // LEI 14.133/2021 - SEÇÃO 1: CABEÇALHO DO CONTRATO
  // Valores EXCLUSIVAMENTE do instrumento contratual (não recalculados)
  if (medicao.orcamento) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('CABEÇALHO DO CONTRATO - Lei 14.133/2021', marginLeft, yPosition)
    yPosition += 5
    doc.setFontSize(7)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text('Valores definidos EXCLUSIVAMENTE pelo instrumento contratual', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(0, 0, 0)
    const cabecalhoContrato = [
      ['Valor Contratado Global (SEM BDI)', formatCurrency(medicao.orcamento.valorContratadoSemBDI)],
      ['Percentual de BDI', `${formatNumber(medicao.orcamento.percentualBDI, 2)}%`],
      ['Valor do BDI', formatCurrency(medicao.orcamento.valorBDI)],
      ['Valor Total do Contrato (COM BDI)', formatCurrency(medicao.orcamento.valorTotalComBDI)],
    ]

    autoTable(doc, {
      startY: yPosition,
      body: cabecalhoContrato,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4, fontStyle: 'bold' },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 120, fontStyle: 'bold' },
        1: { halign: 'right', cellWidth: 70 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
    
    // Linha divisória após cabeçalho
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.5)
    doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition)
    yPosition += 8
  }

  // LEI 14.133/2021 - PDF = ESPELHO FIEL da planilha contratual + percentual medido
  // PROIBIÇÃO ABSOLUTA: Não recalcular valores - apenas reproduzir dados da planilha contratual
  const itensData = medicao.itens.map((item) => {
    // Calcula % Executado (única coisa permitida - aplicação de percentual de execução)
    const percentualExecutado = item.quantidadeContratada > 0 
      ? (item.quantidadeExecutadaPeriodo / item.quantidadeContratada) * 100 
      : 0

    // Valores CONTRATUAIS (NÃO RECALCULADOS - Lei 14.133/2021):
    // - totalDoItem: vem EXCLUSIVAMENTE da planilha contratual
    // - valorUnitario: vem EXCLUSIVAMENTE da planilha contratual
    // - pesoPercentual: vem EXCLUSIVAMENTE da planilha contratual (se existir)
    
    // Valor Total do item na planilha contratual (não recalculado)
    const valorTotalItemPlanilha = item.totalDoItem || (item.quantidadeContratada * item.valorUnitario)

    // LEI 14.133/2021: Valor medido = Quantidade Executada × Preço Unitário Contratual
    // Não reaplicar BDI, não recalcular valores
    return [
      item.codigoServico || '-',
      item.descricao || '-',
      item.unidade || '-',
      formatNumber(item.quantidadeContratada, 2), // Da planilha contratual
      formatNumber(item.quantidadeExecutadaPeriodo, 2), // Quantidade executada (medição)
      `${formatNumber(percentualExecutado, 2)}%`, // % Executado (medição)
      formatCurrency(item.valorUnitario), // Preço unitário contratual (NÃO RECALCULADO)
      formatCurrency(item.valorExecutadoPeriodo), // Valor medido = Qtd Executada × Preço Unitário Contratual
      formatCurrency(valorTotalItemPlanilha), // Total do item na planilha contratual (NÃO RECALCULADO)
      item.pesoPercentual ? `${formatNumber(item.pesoPercentual, 2)}%` : '-', // Da planilha contratual (se existir)
    ]
  })

  // LEI 14.133/2021 - Cabeçalhos da tabela (espelho fiel da planilha contratual)
  const headers = [
    [
      'Código',
      'Descrição',
      'Unidade',
      'Quantidade Contratada',
      'Quantidade Executada',
      '% Executado',
      'Valor Unitário Contratual',
      'Valor Medido',
      'Total Contratual',
      'Peso (%)',
    ],
  ]

  // Tabela principal
  autoTable(doc, {
    startY: yPosition,
    head: headers,
    body: itensData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 7, cellPadding: 2 },
    margin: { left: marginLeft, right: marginRight },
    styles: { overflow: 'linebreak', cellWidth: 'wrap' },
    columnStyles: {
      0: { cellWidth: 25 }, // Código
      1: { cellWidth: 50 }, // Descrição
      2: { cellWidth: 20 }, // Unidade
      3: { halign: 'right', cellWidth: 25 }, // Quantidade Contratada
      4: { halign: 'right', cellWidth: 25 }, // Quantidade Executada
      5: { halign: 'right', cellWidth: 20 }, // % Executado
      6: { halign: 'right', cellWidth: 25 }, // Valor Unitário
      7: { halign: 'right', cellWidth: 25 }, // Valor Acumulado
      8: { halign: 'right', cellWidth: 25 }, // Valor Total
      9: { halign: 'right', cellWidth: 20 }, // Peso (%)
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // LEI 14.133/2021 - Totais da planilha contratual (não recalculados)
  const totalQuantidadeContratada = medicao.itens.reduce((sum, item) => sum + item.quantidadeContratada, 0)
  const totalQuantidadeExecutada = medicao.itens.reduce((sum, item) => sum + item.quantidadeExecutadaPeriodo, 0)
  const totalPercentualExecutado = totalQuantidadeContratada > 0 
    ? (totalQuantidadeExecutada / totalQuantidadeContratada) * 100 
    : 0
  const totalValorMedido = medicao.itens.reduce((sum, item) => sum + item.valorExecutadoPeriodo, 0) // Qtd Executada × Preço Unitário
  const totalContratual = medicao.itens.reduce((sum, item) => sum + (item.totalDoItem || (item.quantidadeContratada * item.valorUnitario)), 0) // Da planilha contratual

  // Totais da planilha contratual (não recalculados)
  const totalPeso = medicao.itens.reduce((sum, item) => sum + (item.pesoPercentual || 0), 0)
  
  const totaisData = [
    [
      'TOTAL',
      '',
      '',
      formatNumber(totalQuantidadeContratada, 2), // Total quantidade contratada
      formatNumber(totalQuantidadeExecutada, 2), // Total quantidade executada
      `${formatNumber(totalPercentualExecutado, 2)}%`, // % Total executado
      '',
      formatCurrency(totalValorMedido), // Total valor medido (Qtd Executada × Preço Unitário Contratual)
      formatCurrency(totalContratual), // Total contratual (da planilha - NÃO RECALCULADO)
      totalPeso > 0 ? `${formatNumber(totalPeso, 2)}%` : '-', // Total peso (da planilha)
    ],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: totaisData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, cellPadding: 2, fontStyle: 'bold' },
    margin: { left: marginLeft, right: marginRight },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 50 },
      2: { cellWidth: 20 },
      3: { halign: 'right', cellWidth: 25 },
      4: { halign: 'right', cellWidth: 25 },
      5: { halign: 'right', cellWidth: 20 },
      6: { halign: 'right', cellWidth: 25 },
      7: { halign: 'right', cellWidth: 25 },
      8: { halign: 'right', cellWidth: 25 },
      9: { halign: 'right', cellWidth: 20 },
    },
  })


  // LEI 14.133/2021 - Frase Final de Governança
  let finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY : yPosition
  if (finalY > pageHeight - 40) {
    doc.addPage()
    finalY = 20
  }
  
  finalY += 10
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(marginLeft, finalY, pageWidth - marginRight, finalY)
  finalY += 8
  
  doc.setFontSize(8)
  doc.setFont('helvetica', 'italic')
  doc.setTextColor(100, 100, 100)
  doc.text(
    '"Nenhum valor nasce no sistema. Nenhum cálculo é inventado. Tudo vem do contrato. Tudo é rastreável. Tudo é auditável."',
    marginLeft,
    finalY,
    { maxWidth: pageWidth - marginLeft - marginRight, align: 'center' }
  )
  finalY += 6
  doc.setFontSize(7)
  doc.text('Regra de Ouro - Lei 14.133/2021', marginLeft, finalY, { align: 'center' })
  finalY += 8

  // Rodapé
  const footerY = pageHeight - marginBottom
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(marginLeft, footerY - 15, pageWidth - marginRight, footerY - 15)

  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text(`Medição Nº ${medicao.numero}`, marginLeft, footerY - 10)
  const now = new Date()
  doc.text(
    `Emitido em: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`,
    pageWidth - marginRight,
    footerY - 10,
    { align: 'right' }
  )

  // Registrar na Caixa de Saída
  if (typeof window !== 'undefined') {
    try {
      import('./services/caixaSaidaService').then(({ registrarDocumentoExpedido }) => {
        const pdfBlob = doc.output('blob')
        const pdfUrl = URL.createObjectURL(pdfBlob)
        
        registrarDocumentoExpedido(
          {
            tipo: 'pdf',
            categoria: 'medicao',
            nome: `Boletim-de-Medicao-${medicao.numero}.pdf`,
            obraNome: obra.nome,
            contratoNumero: medicao.numeroContrato,
            usuario: 'sistema',
            perfil: 'sistema',
            status: 'gerado',
            url: pdfUrl,
            tamanho: pdfBlob.size,
          },
          '192.168.1.5'
        )
      }).catch((error) => {
        console.error('Erro ao registrar na Caixa de Saída:', error)
      })
    } catch (error) {
      console.error('Erro ao registrar na Caixa de Saída:', error)
    }
  }

  // PDF é gerado e aberto em nova aba para visualização, sem download automático
  // O usuário pode optar por fazer download manualmente se desejar
  doc.output('dataurlnewwindow')
}


