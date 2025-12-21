// Geradores de PDF para Aditivos (conforme ABNT e Lei 14.133/2021)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Aditivo, Work } from './types'
import { obterIdentidadeInstitucional } from './services/pdfService'

interface AditivoPDFOptions {
  aditivo: Aditivo
  obra: Work
}

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('pt-BR')
}

// Gerador base para todos os PDFs
function criarPDFBase(titulo: string): jsPDF {
  const doc = new jsPDF('portrait', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 20
  const marginRight = 20
  const marginTop = 20
  const marginBottom = 20

  let yPosition = marginTop

  // Identidade Institucional
  const identidade = obterIdentidadeInstitucional()
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text(identidade.nomeOrgao, marginLeft, yPosition, { align: 'left' })
  yPosition += 6

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, yPosition, { align: 'left' })
  yPosition += 10

  // Linha divisória
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.5)
  doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition)
  yPosition += 15

  // Título
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(titulo, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 15

  return doc
}

function adicionarRodape(doc: jsPDF): void {
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginBottom = 20
  const footerY = pageHeight - marginBottom

  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(20, footerY - 20, doc.internal.pageSize.getWidth() - 20, footerY - 20)

  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', 20, footerY - 15, { align: 'center' })
  doc.text(
    `Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
    20,
    footerY - 10,
    { align: 'center' }
  )
}

// 1. Minuta do Aditivo
export function gerarMinutaAditivoPDF({ aditivo, obra }: AditivoPDFOptions): string {
  const doc = criarPDFBase('MINUTA DO ADITIVO')
  let yPosition = 50

  // Dados do Aditivo
  const dados = [
    ['Número do Aditivo', aditivo.numeroAditivo],
    ['Data', formatDate(aditivo.data)],
    ['Obra', obra.nome],
    ['Tipo', aditivo.tipo.toUpperCase()],
    ['Base Legal', aditivo.baseLegal],
    ['Responsável Técnico', aditivo.responsavelTecnico],
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Campo', 'Valor']],
    body: dados,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10 },
    margin: { left: 20, right: 20 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Justificativa
  if (aditivo.justificativaTecnica) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('JUSTIFICATIVA TÉCNICA', 20, yPosition)
    yPosition += 10

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const justificativaLines = doc.splitTextToSize(aditivo.justificativaTecnica, doc.internal.pageSize.getWidth() - 40)
    doc.text(justificativaLines, 20, yPosition)
    yPosition += justificativaLines.length * 5 + 10
  }

  adicionarRodape(doc)

  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  return url
}

// 2. Parecer Técnico
export function gerarParecerTecnicoPDF({ aditivo, obra }: AditivoPDFOptions): string {
  const doc = criarPDFBase('PARECER TÉCNICO')
  let yPosition = 50

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  const parecer = `Parecer técnico sobre o Aditivo ${aditivo.numeroAditivo} da obra ${obra.nome}.\n\n${aditivo.justificativaTecnica}`
  const parecerLines = doc.splitTextToSize(parecer, doc.internal.pageSize.getWidth() - 40)
  doc.text(parecerLines, 20, yPosition)

  adicionarRodape(doc)

  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  return url
}

// 3. Checklist de Conformidade
export function gerarChecklistConformidadePDF({ aditivo, obra }: AditivoPDFOptions): string {
  const doc = criarPDFBase('CHECKLIST DE CONFORMIDADE')
  let yPosition = 50

  const checklistItems = [
    ['Identificação completa', aditivo.numeroAditivo && aditivo.data ? '✓' : '✗'],
    ['Natureza definida', aditivo.tipo && aditivo.baseLegal ? '✓' : '✗'],
    ['Justificativa técnica', aditivo.justificativaTecnica.length >= 50 ? '✓' : '✗'],
    ['Anexos obrigatórios', aditivo.anexos.length > 0 ? '✓' : '✗'],
    ['Base legal explícita', aditivo.baseLegal ? '✓' : '✗'],
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Item', 'Status']],
    body: checklistItems,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10 },
    margin: { left: 20, right: 20 },
  })

  adicionarRodape(doc)

  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  return url
}

// 4. Extrato para Publicação (PNCP)
export function gerarExtratoPNCPPDF({ aditivo, obra }: AditivoPDFOptions): string {
  const doc = criarPDFBase('EXTRATO PARA PUBLICAÇÃO - PNCP')
  let yPosition = 50

  const dadosPNCP = [
    ['Número do Aditivo', aditivo.numeroAditivo],
    ['Obra', obra.nome],
    ['Tipo', aditivo.tipo.toUpperCase()],
    ['Data', formatDate(aditivo.data)],
    ['Base Legal', aditivo.baseLegal],
  ]

  if (aditivo.impacto.impactoFinanceiro) {
    dadosPNCP.push(['Impacto Financeiro', formatCurrency(aditivo.impacto.impactoFinanceiro.valor)])
  }

  autoTable(doc, {
    startY: yPosition,
    head: [['Campo', 'Valor']],
    body: dadosPNCP,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10 },
    margin: { left: 20, right: 20 },
  })

  adicionarRodape(doc)

  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  return url
}

// 5. Ofício Oficial do Aditivo
export function gerarOficioAditivoPDF({ aditivo, obra }: AditivoPDFOptions): string {
  const doc = criarPDFBase('OFÍCIO OFICIAL DO ADITIVO')
  let yPosition = 50

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')

  const oficio = `Ofício referente ao Aditivo ${aditivo.numeroAditivo} da obra ${obra.nome}.\n\n` +
    `Tipo: ${aditivo.tipo.toUpperCase()}\n` +
    `Base Legal: ${aditivo.baseLegal}\n` +
    `Data: ${formatDate(aditivo.data)}\n\n` +
    `Justificativa:\n${aditivo.justificativaTecnica}`

  const oficioLines = doc.splitTextToSize(oficio, doc.internal.pageSize.getWidth() - 40)
  doc.text(oficioLines, 20, yPosition)

  yPosition += oficioLines.length * 5 + 20

  // Assinaturas
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Assinaturas:', 20, yPosition)
  yPosition += 10

  doc.setFont('helvetica', 'normal')
  doc.text(`Responsável Técnico: ${aditivo.responsavelTecnico}`, 20, yPosition)
  if (aditivo.responsavelTecnicoRegistro) {
    doc.text(`Registro: ${aditivo.responsavelTecnicoRegistro}`, 20, yPosition + 5)
  }

  adicionarRodape(doc)

  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  return url
}




