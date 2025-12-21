// Gerador de PDF do Relatório de Auditoria de Produção (conforme ABNT)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { RelatorioAuditoria, AuditoriaItem } from './services/auditoriaProducaoService'
import { obterIdentidadeInstitucional } from './services/pdfService'

export function gerarRelatorioAuditoriaPDF(relatorio: RelatorioAuditoria): void {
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
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('RELATÓRIO DE AUDITORIA DE PRODUÇÃO', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `Varredura Completa, Correção e Validação Final do Sistema`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  )
  yPosition += 15

  // Data
  doc.setFontSize(10)
  doc.text(
    `Data da Auditoria: ${new Date(relatorio.data).toLocaleDateString('pt-BR')} às ${new Date(relatorio.data).toLocaleTimeString('pt-BR')}`,
    marginLeft,
    yPosition
  )
  yPosition += 15

  // Resumo Executivo
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('1. RESUMO EXECUTIVO', marginLeft, yPosition)
  yPosition += 10

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const resumoData = [
    ['Total de Itens Verificados', relatorio.totalItens.toString()],
    ['Itens OK', relatorio.itensOk.toString()],
    ['Erros', relatorio.itensErro.toString()],
    ['Avisos', relatorio.itensAviso.toString()],
    ['Não Implementados', relatorio.itensNaoImplementado.toString()],
    [
      'Status do Sistema',
      relatorio.sistemaApto ? '✅ APTO PARA PRODUÇÃO' : '❌ NÃO APTO PARA PRODUÇÃO',
    ],
  ]

  autoTable(doc, {
    startY: yPosition,
    head: [['Item', 'Valor']],
    body: resumoData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 10,
    },
    bodyStyles: { fontSize: 9 },
    margin: { left: marginLeft, right: marginRight },
    styles: { cellPadding: 3 },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 15

  // Detalhamento por Categoria
  const categorias = Object.entries(
    relatorio.itens.reduce((acc, item) => {
      if (!acc[item.categoria]) {
        acc[item.categoria] = []
      }
      acc[item.categoria].push(item)
      return acc
    }, {} as Record<string, AuditoriaItem[]>)
  )

  categorias.forEach(([categoria, itens], catIndex) => {
    if (yPosition > pageHeight - 80) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text(`2.${catIndex + 1} ${categoria}`, marginLeft, yPosition)
    yPosition += 8

    itens.forEach((item) => {
      if (yPosition > pageHeight - 60) {
        doc.addPage()
        yPosition = marginTop
      }

      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      const statusIcon = item.status === 'ok' ? '✅' : item.status === 'erro' ? '❌' : item.status === 'aviso' ? '⚠️' : '⏸️'
      doc.text(`${statusIcon} ${item.item}`, marginLeft, yPosition)
      yPosition += 6

      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.text(`Status: ${item.status.toUpperCase()}`, marginLeft + 5, yPosition)
      yPosition += 5

      doc.text(item.mensagem, marginLeft + 5, yPosition, { maxWidth: pageWidth - marginRight - 5 })
      yPosition += 8

      if (item.correcao) {
        doc.setTextColor(217, 119, 6)
        doc.text(`Correção: ${item.correcao}`, marginLeft + 5, yPosition, { maxWidth: pageWidth - marginRight - 5 })
        doc.setTextColor(0, 0, 0)
        yPosition += 6
      }

      yPosition += 3
    })
  })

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
  doc.output('dataurlnewwindow', {
    filename: `Relatorio-Auditoria-Producao-${new Date().toISOString().split('T')[0]}.pdf`,
  })
}




