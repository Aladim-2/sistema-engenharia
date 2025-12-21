// Gerador de PDF oficial para Folha de Medição e Pagamento (conforme Lei 14.133/2021 e ABNT)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Medicao, ItemMedicao, Work } from './types'
import { getWork, getWorkFacts } from './storage'

interface PDFMedicaoOptions {
  obra: NonNullable<ReturnType<typeof getWork>>
  facts: ReturnType<typeof getWorkFacts>
  medicao: {
    numero: string
    tipo: string
    competencia: string
    periodoInicio: string
    periodoFim: string
    numeroContrato: string
    numeroProcesso: string
    itens: ItemMedicao[]
    modoMedicao: 'analitico' | 'sintetico'
    formaCalculo: 'percentual' | 'fixo'
    valorContratadoGlobal: number
    valorROO: number
    valorMedicaoBase: number
    percentualDIB: string
    totalComDIB: number
    retencoes: Array<{
      tipo: string
      descricao: string
      percentual?: number
      valor: number
      observacao?: string
    }>
    valorBruto: number
    valorLiquido: number
    checklist: {
      contratoVigente: boolean
      ordemServico: boolean
      diarioObraPeriodo: boolean
      relatorioFotografico: boolean
      medicaoFisicaCompativel: boolean
      cronogramaAtualizado: boolean
      ausenciaNCImpeditivas: boolean
    }
    parecerTecnico: string
    parecerAdministrativo: string
    assinaturas: {
      gestor?: {
        nome: string
        cargo: string
        data: string
        hora: string
      }
      fiscal?: {
        nome: string
        cargo: string
        data: string
        hora: string
      }
    }
    observacoesTecnicasFiscal?: string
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

export function generateFolhaMedicaoPDF({ obra, facts, medicao }: PDFMedicaoOptions): void {
  const doc = new jsPDF('portrait', 'mm', 'a4')

  // Margens ABNT
  const marginTop = 25
  const marginBottom = 25
  const marginLeft = 30
  const marginRight = 20
  const pageWidth = 210
  const pageHeight = 297
  const contentWidth = pageWidth - marginLeft - marginRight

  let yPosition = marginTop

  // Cabeçalho fixo
  const drawHeader = (pageNumber: number) => {
    // Logomarca (placeholder)
    doc.setFillColor(30, 58, 138)
    doc.rect(marginLeft, 10, 20, 15, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(10)
    doc.text('LOGO', marginLeft + 10, 20, { align: 'center' })

    // Nome do órgão/empresa
    doc.setTextColor(0, 0, 0)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(obra?.unidade || 'ÓRGÃO GESTOR', marginLeft + 25, 18)

    // Linha divisória
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.5)
    doc.line(marginLeft, 28, pageWidth - marginRight, 28)

    // Referência legal
    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text('Conforme Lei 14.133/2021', marginLeft, 35)

    return 40 // Retorna posição Y após cabeçalho
  }

  // Rodapé fixo
  const drawFooter = (pageNumber: number, totalPages: number) => {
    const footerY = pageHeight - marginBottom

    // Linha divisória
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.3)
    doc.line(marginLeft, footerY - 15, pageWidth - marginRight, footerY - 15)

    // Informações do rodapé
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(
      `Página ${pageNumber} de ${totalPages}`,
      marginLeft,
      footerY - 10
    )

    // Data e hora de emissão
    const now = new Date()
    doc.text(
      `Emitido em: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`,
      pageWidth - marginRight,
      footerY - 10,
      { align: 'right' }
    )

    // Identificador único
    doc.text(
      `Folha de Medição e Pagamento Nº ${medicao.numero}`,
      pageWidth / 2,
      footerY - 5,
      { align: 'center' }
    )
  }

  // Função para adicionar nova página
  const addNewPage = (pageNumber: number) => {
    doc.addPage()
    yPosition = drawHeader(pageNumber)
    drawFooter(pageNumber, 0) // Total será atualizado depois
  }

  // CAPA
  yPosition = drawHeader(1)
  
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('FOLHA DE MEDIÇÃO E PAGAMENTO', pageWidth / 2, yPosition + 20, { align: 'center' })
  
  yPosition += 40

  // Dados da obra e medição
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('1. IDENTIFICAÇÃO', marginLeft, yPosition)
  yPosition += 12

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const identificacao = [
    ['Obra', obra?.nome || 'N/A'],
    ['Local', obra?.local || 'N/A'],
    ['Número da Medição', medicao.numero],
    ['Tipo de Medição', medicao.tipo === 'parcial' ? 'Parcial' : 'Final'],
    ['Competência', medicao.competencia],
    ['Período Executado', `${new Date(medicao.periodoInicio).toLocaleDateString('pt-BR')} a ${new Date(medicao.periodoFim).toLocaleDateString('pt-BR')}`],
    ['Número do Contrato', medicao.numeroContrato || facts?.contract?.number || 'N/A'],
    ['Número do Processo', medicao.numeroProcesso || 'N/A'],
    ['Unidade Gestora', obra?.unidade || 'N/A'],
    ['Gestor', obra?.gestor || 'N/A'],
    ['Fiscal', obra?.fiscal || 'N/A'],
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Campo', 'Informação']],
    body: identificacao,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 3 },
    margin: { left: marginLeft, right: marginRight },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Verificar se precisa de nova página antes de valores consolidados
  if (yPosition > pageHeight - marginBottom - 50) {
    addNewPage(2)
  }

  // Valores consolidados
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('2. VALORES CONSOLIDADOS', marginLeft, yPosition)
  yPosition += 10

  const valores = [
    ['Valor Base da Medição', formatCurrency(medicao.valorMedicaoBase)],
    ['BDI/DIB Aplicado', medicao.percentualDIB ? `${medicao.percentualDIB}%` : '0%'],
    ['Valor Total com BDI/DIB', formatCurrency(medicao.totalComDIB)],
  ]

  if (medicao.retencoes && medicao.retencoes.length > 0) {
    valores.push(['Retenções', formatCurrency(medicao.valorBruto - medicao.valorLiquido)])
    valores.push(['Valor Líquido a Pagar', formatCurrency(medicao.valorLiquido)])
  } else {
    valores.push(['Valor Total a Pagar', formatCurrency(medicao.totalComDIB)])
  }

  autoTable(doc, {
    startY: yPosition,
    head: [['Item', 'Valor']],
    body: valores,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 10, cellPadding: 4 },
    margin: { left: marginLeft, right: marginRight },
    columnStyles: { 1: { halign: 'right' } },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Verificar se precisa de nova página
  if (yPosition > pageHeight - marginBottom - 50) {
    addNewPage(2)
  }

  // Verificar se precisa de nova página antes do boletim
  if (yPosition > pageHeight - marginBottom - 80) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // BOLETIM DE MEDIÇÃO
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('3. BOLETIM DE MEDIÇÃO', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text(`Modo: ${medicao.modoMedicao === 'analitico' ? 'Planilha Analítica (ROO)' : 'Planilha Sintética'} | Forma de Cálculo: ${medicao.formaCalculo === 'percentual' ? 'Por Percentual Executado' : 'Por Quantidade Executada'}`, marginLeft, yPosition)
  yPosition += 10

  // Preparar dados da tabela de itens
  const itensData = medicao.itens.map((item) => {
    if (medicao.modoMedicao === 'analitico') {
      return [
        item.codigoServico || '-',
        item.descricao || '-',
        item.unidade || '-',
        formatNumber(item.quantidadeContratada, 2),
        formatCurrency(item.valorUnitario),
        medicao.formaCalculo === 'percentual' 
          ? `${formatNumber(item.percentualAvancoFisico, 2)}%`
          : formatNumber(item.quantidadeExecutadaPeriodo, 2),
        formatNumber(item.quantidadeExecutadaPeriodo, 2),
        formatCurrency(item.valorExecutadoPeriodo),
        formatCurrency(item.valorAcumulado),
      ]
    } else {
      return [
        item.codigoServico || '-',
        item.descricao || '-',
        item.unidade || '-',
        formatNumber(item.quantidadeContratada, 2),
        formatCurrency(item.valorUnitario),
        medicao.formaCalculo === 'percentual' 
          ? `${formatNumber(item.percentualAvancoFisico, 2)}%`
          : formatNumber(item.quantidadeExecutadaPeriodo, 2),
        formatCurrency(item.valorExecutadoPeriodo),
        formatCurrency(item.valorAcumulado),
      ]
    }
  })

  const headers = medicao.modoMedicao === 'analitico'
    ? [['Código', 'Descrição', 'Un.', 'Qtd. Contratada', 'Valor Unit.', medicao.formaCalculo === 'percentual' ? '% Exec.' : 'Qtd. Exec.', 'Qtd. Executada', 'Valor Base', 'Valor c/ BDI']]
    : [['Código', 'Descrição', 'Un.', 'Qtd. Contratada', 'Valor Unit.', medicao.formaCalculo === 'percentual' ? '% Exec.' : 'Qtd. Exec.', 'Valor Base', 'Valor c/ BDI']]

  autoTable(doc, {
    startY: yPosition,
    head: headers,
    body: itensData,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 7, cellPadding: 2 },
    margin: { left: marginLeft, right: marginRight },
    styles: { overflow: 'linebreak', cellWidth: 'wrap' },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
      8: { halign: 'right' },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Totais do boletim
  const totaisData = [
    ['Valor Contratado Global', formatCurrency(medicao.valorContratadoGlobal || medicao.valorROO)],
    ['Valor da Medição (Base)', formatCurrency(medicao.valorMedicaoBase)],
    ['BDI/DIB', medicao.percentualDIB ? `${medicao.percentualDIB}%` : '0%'],
    ['Valor Total com BDI/DIB', formatCurrency(medicao.totalComDIB)],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: totaisData,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 4, fontStyle: 'bold' },
    margin: { left: marginLeft, right: marginRight },
    columnStyles: { 1: { halign: 'right' } },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Verificar se precisa de nova página antes da memória de cálculo
  if (yPosition > pageHeight - marginBottom - 80) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // Memória de cálculo do BDI/DIB
  if (medicao.percentualDIB) {
    const percentualDIBNumero = parseFloat(medicao.percentualDIB.replace(',', '.')) || 0
    const fatorBDI = 1 + (percentualDIBNumero / 100)

    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('Memória de Cálculo do BDI/DIB:', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const memoriaBDI = [
      ['Percentual BDI/DIB informado', `${medicao.percentualDIB}%`],
      ['Fator BDI/DIB calculado', formatNumber(fatorBDI, 4)],
      ['Fórmula', `fatorBDI = 1 + (BDI / 100) = 1 + (${percentualDIBNumero} / 100) = ${formatNumber(fatorBDI, 4)}`],
      ['Valor Base da Medição', formatCurrency(medicao.valorMedicaoBase)],
      ['Valor Total com BDI/DIB', formatCurrency(medicao.totalComDIB)],
      ['Fórmula Final', `Valor Total = Valor Base × Fator BDI = ${formatCurrency(medicao.valorMedicaoBase)} × ${formatNumber(fatorBDI, 4)} = ${formatCurrency(medicao.totalComDIB)}`],
    ]

    autoTable(doc, {
      startY: yPosition,
      body: memoriaBDI,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 3 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: { 1: { halign: 'right' } },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 15
  }

  // Retenções (se houver)
  if (medicao.retencoes && medicao.retencoes.length > 0) {
    if (yPosition > pageHeight - marginBottom - 50) {
      addNewPage(doc.getNumberOfPages() + 1)
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('4. RETENÇÕES', marginLeft, yPosition)
    yPosition += 10

    const retencoesData = medicao.retencoes.map((ret) => [
      ret.tipo,
      ret.descricao,
      ret.percentual ? `${ret.percentual}%` : '-',
      formatCurrency(ret.valor),
    ])

    autoTable(doc, {
      startY: yPosition,
      head: [['Tipo', 'Descrição', 'Percentual', 'Valor']],
      body: retencoesData,
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: { 3: { halign: 'right' } },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10

    // Valor líquido
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(`Valor Líquido a Pagar: ${formatCurrency(medicao.valorLiquido)}`, marginLeft, yPosition)
    yPosition += 10
  }

  // Verificar se precisa de nova página
  if (yPosition > pageHeight - marginBottom - 50) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // Verificar se precisa de nova página antes do checklist
  if (yPosition > pageHeight - marginBottom - 80) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // CHECKLIST DOCUMENTAL
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('5. CHECKLIST DOCUMENTAL', marginLeft, yPosition)
  yPosition += 10

  const checklistItems = [
    ['Contrato vigente', medicao.checklist.contratoVigente ? '✓ Conforme' : '✗ Não Conforme'],
    ['Ordem de Serviço', medicao.checklist.ordemServico ? '✓ Conforme' : '✗ Não Conforme'],
    ['Diário de Obra do período', medicao.checklist.diarioObraPeriodo ? '✓ Conforme' : '✗ Não Conforme'],
    ['Relatório Fotográfico', medicao.checklist.relatorioFotografico ? '✓ Conforme' : '✗ Não Conforme'],
    ['Medição física compatível', medicao.checklist.medicaoFisicaCompativel ? '✓ Conforme' : '✗ Não Conforme'],
    ['Cronograma atualizado', medicao.checklist.cronogramaAtualizado ? '✓ Conforme' : '✗ Não Conforme'],
    ['Ausência de NC impeditivas', medicao.checklist.ausenciaNCImpeditivas ? '✓ Conforme' : '✗ Não Conforme'],
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Item', 'Status']],
    body: checklistItems,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 4 },
    margin: { left: marginLeft, right: marginRight },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Verificar se precisa de nova página
  if (yPosition > pageHeight - marginBottom - 50) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // PARECER TÉCNICO
  if (medicao.parecerTecnico) {
    // Verificar se precisa de nova página antes do parecer técnico
    if (yPosition > pageHeight - marginBottom - 80) {
      addNewPage(doc.getNumberOfPages() + 1)
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('6. PARECER TÉCNICO', marginLeft, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const parecerTecnicoLines = doc.splitTextToSize(medicao.parecerTecnico, contentWidth)
    
    // Adicionar texto com quebra de página se necessário
    let currentLine = 0
    while (currentLine < parecerTecnicoLines.length) {
      if (yPosition > pageHeight - marginBottom - 30) {
        addNewPage(doc.getNumberOfPages() + 1)
      }
      doc.text(parecerTecnicoLines[currentLine], marginLeft, yPosition)
      yPosition += 5
      currentLine++
    }
    
    yPosition += 10
  }

  // PARECER ADMINISTRATIVO
  if (medicao.parecerAdministrativo) {
    // Verificar se precisa de nova página antes do parecer administrativo
    if (yPosition > pageHeight - marginBottom - 80) {
      addNewPage(doc.getNumberOfPages() + 1)
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('7. PARECER ADMINISTRATIVO', marginLeft, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const parecerAdmLines = doc.splitTextToSize(medicao.parecerAdministrativo, contentWidth)
    
    // Adicionar texto com quebra de página se necessário
    let currentLine = 0
    while (currentLine < parecerAdmLines.length) {
      if (yPosition > pageHeight - marginBottom - 30) {
        addNewPage(doc.getNumberOfPages() + 1)
      }
      doc.text(parecerAdmLines[currentLine], marginLeft, yPosition)
      yPosition += 5
      currentLine++
    }
    
    yPosition += 10
  }

  // OBSERVAÇÕES TÉCNICAS (se houver)
  if (medicao.observacoesTecnicasFiscal) {
    // Verificar se precisa de nova página antes das observações
    if (yPosition > pageHeight - marginBottom - 80) {
      addNewPage(doc.getNumberOfPages() + 1)
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('8. OBSERVAÇÕES TÉCNICAS DO FISCAL', marginLeft, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const observacoesLines = doc.splitTextToSize(medicao.observacoesTecnicasFiscal, contentWidth)
    
    // Adicionar texto com quebra de página se necessário
    let currentLine = 0
    while (currentLine < observacoesLines.length) {
      if (yPosition > pageHeight - marginBottom - 30) {
        addNewPage(doc.getNumberOfPages() + 1)
      }
      doc.text(observacoesLines[currentLine], marginLeft, yPosition)
      yPosition += 5
      currentLine++
    }
    
    yPosition += 10
  }

  // Verificar se precisa de nova página antes das assinaturas (precisa de bastante espaço)
  if (yPosition > pageHeight - marginBottom - 100) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  // ASSINATURAS
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('9. ASSINATURAS E RESPONSABILIDADES', marginLeft, yPosition)
  yPosition += 20

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  // Assinatura do Fiscal (lado esquerdo)
  const fiscalY = yPosition
  doc.line(marginLeft, fiscalY, marginLeft + 80, fiscalY)
  
  if (medicao.assinaturas.fiscal?.nome) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(medicao.assinaturas.fiscal.nome, marginLeft, fiscalY - 3)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    if (medicao.assinaturas.fiscal.cargo) {
      doc.text(medicao.assinaturas.fiscal.cargo, marginLeft, fiscalY - 8)
    }
    if (medicao.assinaturas.fiscal.data) {
      doc.text(
        `Assinado em ${new Date(medicao.assinaturas.fiscal.data).toLocaleDateString('pt-BR')} às ${medicao.assinaturas.fiscal.hora}`,
        marginLeft,
        fiscalY - 13
      )
    }
  }
  doc.setFontSize(9)
  doc.text('Fiscal de Obra', marginLeft, fiscalY + 8)

  // Assinatura do Gestor (lado direito)
  const gestorY = yPosition
  doc.line(pageWidth - marginRight - 80, gestorY, pageWidth - marginRight, gestorY)
  
  if (medicao.assinaturas.gestor?.nome) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(medicao.assinaturas.gestor.nome, pageWidth - marginRight - 80, gestorY - 3)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    if (medicao.assinaturas.gestor.cargo) {
      doc.text(medicao.assinaturas.gestor.cargo, pageWidth - marginRight - 80, gestorY - 8)
    }
    if (medicao.assinaturas.gestor.data) {
      doc.text(
        `Assinado em ${new Date(medicao.assinaturas.gestor.data).toLocaleDateString('pt-BR')} às ${medicao.assinaturas.gestor.hora}`,
        pageWidth - marginRight - 80,
        gestorY - 13
      )
    }
  }
  doc.setFontSize(9)
  doc.text('Gestor do Contrato', pageWidth - marginRight - 80, gestorY + 8)

  yPosition = Math.max(fiscalY, gestorY) + 25

  // Nota de responsabilidade legal
  if (yPosition > pageHeight - marginBottom - 30) {
    addNewPage(doc.getNumberOfPages() + 1)
  }

  doc.setFontSize(8)
  doc.setFont('helvetica', 'italic')
  doc.setTextColor(100, 100, 100)
  const notaLegal = 'Esta Folha de Medição e Pagamento é um documento oficial com valor jurídico-administrativo, conforme Lei 14.133/2021. Todas as informações aqui registradas são de responsabilidade dos signatários.'
  const notaLegalLines = doc.splitTextToSize(notaLegal, contentWidth)
  
  let currentLine = 0
  while (currentLine < notaLegalLines.length) {
    if (yPosition > pageHeight - marginBottom - 30) {
      addNewPage(doc.getNumberOfPages() + 1)
    }
    doc.text(notaLegalLines[currentLine], marginLeft, yPosition)
    yPosition += 4
    currentLine++
  }

  // Atualizar número total de páginas em todos os rodapés
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    drawFooter(i, totalPages)
  }

  // Salvar PDF
  const fileName = `Folha_Medicao_Pagamento_${medicao.numero}_${obra?.nome?.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(fileName)
}

