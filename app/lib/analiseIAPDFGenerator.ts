// Gerador de PDF oficial para Análise IA (conforme ABNT e Lei 14.133/2021)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Work } from './types'

interface AnaliseIAPDFOptions {
  analise: {
    id: string
    data: string
    obraId?: string
    obraNome?: string
    imagemUrl: string
    riscosIdentificados: string[]
    possiveisNC: string[]
    normasRelacionadas: string[]
    sugestoes: string[]
    confianca: number
  }
  obra?: {
    nome: string
    unidade: string
    local?: string
  }
}

export function generateAnaliseIAPDF({ analise, obra }: AnaliseIAPDFOptions): void {
  const doc = new jsPDF('portrait', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 20 // Margem ABNT: 3cm
  const marginRight = 20
  const marginTop = 20
  const marginBottom = 20

  let yPosition = marginTop

  // Cabeçalho Institucional (ABNT)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('IGEC - SISTEMA DE GESTÃO DE CONTRATOS E OBRAS', marginLeft, yPosition, { align: 'left' })
  yPosition += 6

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, yPosition, { align: 'left' })
  yPosition += 8

  // Linha divisória
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.5)
  doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition)
  yPosition += 10

  // Título do Documento
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('RELATÓRIO TÉCNICO DE ANÁLISE IA', marginLeft, yPosition, { align: 'center' })
  yPosition += 8

  // Aviso Importante
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(255, 165, 0)
  doc.text('⚠️ ANÁLISE AUTOMATIZADA DE APOIO', marginLeft, yPosition, { align: 'center' })
  yPosition += 6
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(0, 0, 0)
  doc.text('A validação é de responsabilidade do Fiscal/Gestor.', marginLeft, yPosition, { align: 'center' })
  yPosition += 10

  // Identificação da Obra
  if (obra) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('1. IDENTIFICAÇÃO DA OBRA', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const obraData = [
      ['Nome da Obra', obra.nome],
      ['Unidade', obra.unidade],
      ['Local', obra.local || '-'],
    ]

    autoTable(doc, {
      startY: yPosition,
      body: obraData,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 60, fontStyle: 'bold' },
        1: { cellWidth: 110 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Identificação da Análise
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('2. IDENTIFICAÇÃO DA ANÁLISE', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const analiseData = [
    ['Data da Análise', new Date(analise.data).toLocaleDateString('pt-BR')],
    ['Hora da Análise', new Date(analise.data).toLocaleTimeString('pt-BR')],
    ['Nível de Confiança', `${analise.confianca}%`],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: analiseData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: { fontSize: 9, cellPadding: 4 },
    margin: { left: marginLeft, right: marginRight },
    columnStyles: {
      0: { cellWidth: 60, fontStyle: 'bold' },
      1: { cellWidth: 110 },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Riscos Identificados
  if (analise.riscosIdentificados.length > 0) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('3. RISCOS IDENTIFICADOS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const riscosData = analise.riscosIdentificados.map((risco, index) => [String(index + 1), risco])

    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Descrição do Risco']],
      body: riscosData,
      theme: 'grid',
      headStyles: {
        fillColor: [255, 165, 0],
        textColor: 0,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 155 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Possíveis Não Conformidades
  if (analise.possiveisNC.length > 0) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('4. POSSÍVEIS NÃO CONFORMIDADES', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const ncData = analise.possiveisNC.map((nc, index) => [String(index + 1), nc])

    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Descrição da Possível NC']],
      body: ncData,
      theme: 'grid',
      headStyles: {
        fillColor: [220, 38, 38],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 155 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Normas Relacionadas
  if (analise.normasRelacionadas.length > 0) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('5. NORMAS RELACIONADAS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const normasData = analise.normasRelacionadas.map((norma, index) => [String(index + 1), norma])

    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Norma']],
      body: normasData,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 155 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Sugestões
  if (analise.sugestoes.length > 0) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('6. SUGESTÕES TÉCNICAS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const sugestoesData = analise.sugestoes.map((sugestao, index) => [String(index + 1), sugestao])

    autoTable(doc, {
      startY: yPosition,
      head: [['#', 'Sugestão']],
      body: sugestoesData,
      theme: 'grid',
      headStyles: {
        fillColor: [34, 197, 94],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9, cellPadding: 4 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 155 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Rodapé (ABNT)
  const footerY = pageHeight - marginBottom
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(marginLeft, footerY - 20, pageWidth - marginRight, footerY - 20)

  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, footerY - 15, { align: 'center' })
  doc.text('Análise automatizada de apoio. Validação de responsabilidade do Fiscal/Gestor.', marginLeft, footerY - 10, { align: 'center' })
  const now = new Date()
  doc.text(
    `Gerado em: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`,
    marginLeft,
    footerY - 5,
    { align: 'center' }
  )

  // Numeração de páginas (ABNT)
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - marginRight, pageHeight - 10, { align: 'right' })
  }

  // Abre o PDF em nova aba
  doc.output('dataurlnewwindow', { filename: `Analise-IA-${analise.id}.pdf` })
}




