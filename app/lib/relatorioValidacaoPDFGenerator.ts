// Gerador de PDF do Relatório de Validação do Sistema (conforme ABNT)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { RelatorioValidacao, ValidacaoAba } from './services/validacaoSistemaService'
import { obterIdentidadeInstitucional } from './services/pdfService'

export function gerarRelatorioValidacaoPDF(relatorio: RelatorioValidacao): void {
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
  doc.text('RELATÓRIO DE VALIDAÇÃO DO SISTEMA', pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `Varredura Completa, Correção e Validação do Menu Principal`,
    pageWidth / 2,
    yPosition,
    { align: 'center' }
  )
  yPosition += 15

  // Data
  doc.setFontSize(10)
  doc.text(
    `Data da Validação: ${new Date(relatorio.data).toLocaleDateString('pt-BR')} às ${new Date(relatorio.data).toLocaleTimeString('pt-BR')}`,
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
    ['Total de Abas Verificadas', relatorio.totalAbas.toString()],
    ['Abas Funcionais', relatorio.abasFuncionais.toString()],
    ['Abas com Ressalva', relatorio.abasComRessalva.toString()],
    ['Abas Não Funcionais', relatorio.abasNaoFuncionais.toString()],
    ['Abas Não Encontradas', relatorio.abasNaoEncontradas.toString()],
    ['Erros Críticos', relatorio.errosCriticos.toString()],
    ['Avisos', relatorio.avisos.toString()],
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

  // Detalhamento por Aba
  if (yPosition > pageHeight - 60) {
    doc.addPage()
    yPosition = marginTop
  }

  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('2. DETALHAMENTO POR ABA', marginLeft, yPosition)
  yPosition += 10

  // Agrupar por categoria
  const categorias = [
    'DASHBOARDS',
    'GESTÃO E CADASTRO',
    'GOVERNANÇA',
    'FISCALIZAÇÃO',
    'ADMINISTRATIVO',
    'SISTEMA',
  ]

  categorias.forEach((categoria) => {
    const abasCategoria = relatorio.validacoes.filter((v) =>
      v.rota.includes(categoria.toLowerCase().split(' ')[0])
    )

    if (abasCategoria.length === 0) return

    if (yPosition > pageHeight - 80) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text(`2.${categorias.indexOf(categoria) + 1} ${categoria}`, marginLeft, yPosition)
    yPosition += 8

    abasCategoria.forEach((validacao) => {
      if (yPosition > pageHeight - 60) {
        doc.addPage()
        yPosition = marginTop
      }

      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.text(validacao.nome, marginLeft, yPosition)
      yPosition += 6

      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.text(`Rota: ${validacao.rota}`, marginLeft + 5, yPosition)
      yPosition += 5

      const statusLabel =
        validacao.status === 'funcional'
          ? '✅ Funcional'
          : validacao.status === 'funcional-com-ressalva'
          ? '⚠️ Funcional com Ressalva'
          : validacao.status === 'nao-funcional'
          ? '❌ Não Funcional'
          : '🔍 Não Encontrada'

      doc.text(`Status: ${statusLabel}`, marginLeft + 5, yPosition)
      yPosition += 5

      if (validacao.erros.length > 0) {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(220, 38, 38)
        doc.text('Erros:', marginLeft + 5, yPosition)
        yPosition += 5
        doc.setFont('helvetica', 'normal')
        validacao.erros.forEach((erro) => {
          doc.text(`• ${erro}`, marginLeft + 10, yPosition, { maxWidth: pageWidth - marginRight - 10 })
          yPosition += 5
        })
        doc.setTextColor(0, 0, 0)
      }

      if (validacao.avisos.length > 0) {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(217, 119, 6)
        doc.text('Avisos:', marginLeft + 5, yPosition)
        yPosition += 5
        doc.setFont('helvetica', 'normal')
        validacao.avisos.forEach((aviso) => {
          doc.text(`• ${aviso}`, marginLeft + 10, yPosition, { maxWidth: pageWidth - marginRight - 10 })
          yPosition += 5
        })
        doc.setTextColor(0, 0, 0)
      }

      yPosition += 5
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
  doc.output('dataurlnewwindow', { filename: `Relatorio-Validacao-Sistema-${new Date().toISOString().split('T')[0]}.pdf` })
}




