// Gerador de PDF de Certificado de Capacitação (conforme ABNT)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { obterIdentidadeInstitucional } from './services/pdfService'

interface CertificadoData {
  usuario: string
  dataEmissao: string
  materiaisConcluidos: number
  totalMateriais: number
  progresso: number
}

export function gerarCertificadoPDF(certificado: CertificadoData, usuario: string): void {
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
  yPosition += 20

  // Título
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('CERTIFICADO DE CAPACITAÇÃO', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 15

  // Conteúdo
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Certificamos que', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 10

  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(certificado.usuario, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('concluiu com sucesso a capacitação no sistema IGEC,', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 8
  doc.text('totalizando', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 8

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(
    `${certificado.materiaisConcluidos} de ${certificado.totalMateriais} materiais (${certificado.progresso.toFixed(0)}%)`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  )
  yPosition += 15

  // Data
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `Emitido em ${new Date(certificado.dataEmissao).toLocaleDateString('pt-BR')}`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  )
  yPosition += 20

  // Assinaturas
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Assinatura Digital', marginLeft, yPosition)
  doc.text('Assinatura Digital', pageWidth - marginRight, yPosition, { align: 'right' })
  yPosition += 5

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Sistema IGEC', marginLeft, yPosition)
  doc.text('Responsável Técnico', pageWidth - marginRight, yPosition, { align: 'right' })
  yPosition += 20

  // Rodapé
  const footerY = pageHeight - marginBottom
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(marginLeft, footerY - 20, pageWidth - marginRight, footerY - 20)

  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, footerY - 15, { align: 'center' })
  doc.text(
    `Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
    marginLeft,
    footerY - 10,
    { align: 'center' }
  )

  // Abre o PDF em nova aba
  doc.output('dataurlnewwindow', { filename: `Certificado-Capacitacao-${certificado.usuario}.pdf` })
}




