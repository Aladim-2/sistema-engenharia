// Gerador de PDF oficial para Não Conformidade (conforme Lei 14.133/2021)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { NaoConformidade, NormaRegulamentadora } from './types'
import { getWork, getWorkFacts, getNormaRegulamentadora } from './storage'
import { registrarDocumentoExpedido } from './services/caixaSaidaService'

interface NCPDFOptions {
  nc: NaoConformidade
  obra: NonNullable<ReturnType<typeof getWork>>
  facts: ReturnType<typeof getWorkFacts>
}

export function generateNCPDF({ nc, obra, facts }: NCPDFOptions): void {
  const doc = new jsPDF('portrait', 'mm', 'a4')
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const marginLeft = 15
  const marginRight = 15
  const marginTop = 20
  const marginBottom = 20

  let yPosition = marginTop

  // Cabeçalho Institucional
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('IGEC - SISTEMA DE GESTÃO DE CONTRATOS E OBRAS', marginLeft, yPosition, { align: 'left' })
  yPosition += 8

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, yPosition, { align: 'left' })
  yPosition += 10

  // Linha divisória
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.5)
  doc.line(marginLeft, yPosition, pageWidth - marginRight, yPosition)
  yPosition += 10

  // Título do Documento
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('NÃO CONFORMIDADE (NC)', marginLeft, yPosition, { align: 'center' })
  yPosition += 10

  // Identificação da Obra
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('IDENTIFICAÇÃO DA OBRA', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const obraData = [
    ['Nome da Obra', obra.nome],
    ['Unidade', obra.unidade],
    ['Local', obra.local || '-'],
    ['Endereço', obra.endereco || '-'],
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
      1: { cellWidth: 120 },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Identificação do Contrato
  if (facts.contract) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('IDENTIFICAÇÃO DO CONTRATO', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const contratoData = [
      ['Número do Contrato', facts.contract.number || '-'],
      ['Número do Processo', facts.contract.number || '-'],
      ['Data de Início', facts.contract.startDate ? new Date(facts.contract.startDate).toLocaleDateString('pt-BR') : '-'],
      ['Data de Término', facts.contract.endDate ? new Date(facts.contract.endDate).toLocaleDateString('pt-BR') : '-'],
    ]

    autoTable(doc, {
      startY: yPosition,
      body: contratoData,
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
        1: { cellWidth: 120 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Dados da Não Conformidade
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('DADOS DA NÃO CONFORMIDADE', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const ncData = [
    ['Número de Registro', nc.numeroRegistro],
    ['Data da Ocorrência', new Date(nc.dataOcorrencia).toLocaleDateString('pt-BR')],
    ['Categoria', nc.categoria.toUpperCase()],
    ['Tipo', nc.tipo],
    ['Localização Específica', nc.localizacaoEspecifica],
    ['Status', nc.status === 'aberta' ? 'ABERTA' : nc.status === 'em-correcao' ? 'EM CORREÇÃO' : 'ENCERRADA'],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: ncData,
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
      1: { cellWidth: 120 },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Descrição Completa
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('DESCRIÇÃO COMPLETA DA NÃO CONFORMIDADE', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const descricaoLines = doc.splitTextToSize(nc.descricaoFato, pageWidth - marginLeft - marginRight)
  doc.text(descricaoLines, marginLeft, yPosition)
  yPosition += descricaoLines.length * 5 + 10

  // Normas Violadas
  if (nc.normasVioladas.length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('NORMAS VIOLADAS', marginLeft, yPosition)
    yPosition += 8

    const normasData = nc.normasVioladas.map((nv) => {
      const nr = getNormaRegulamentadora(nv.nrId)
      return [
        nv.codigoNR,
        nv.tituloNR,
        nv.itemSubitem || '-',
        nv.descricaoViolacao,
      ]
    })

    autoTable(doc, {
      startY: yPosition,
      head: [['Código', 'Título', 'Item/Subitem', 'Descrição da Violação']],
      body: normasData,
      theme: 'grid',
      headStyles: {
        fillColor: [139, 0, 0],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: { fontSize: 8, cellPadding: 3 },
      margin: { left: marginLeft, right: marginRight },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 50 },
        2: { cellWidth: 30 },
        3: { cellWidth: 70 },
      },
    })

    yPosition = (doc as any).lastAutoTable.finalY + 10
  }

  // Evidências
  if (nc.evidencias.length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('EVIDÊNCIAS ANEXADAS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    nc.evidencias.forEach((evidencia, index) => {
      doc.text(`${index + 1}. ${evidencia.tipo.toUpperCase()}: ${evidencia.descricao}`, marginLeft, yPosition)
      yPosition += 6
      doc.text(`   Data: ${new Date(evidencia.dataUpload).toLocaleDateString('pt-BR')} | Por: ${evidencia.uploadedBy}`, marginLeft, yPosition)
      yPosition += 8
    })
  }

  // Prazo e Responsável
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('PRAZO E RESPONSÁVEL', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const prazoData = [
    ['Prazo para Correção', new Date(nc.prazoCorrecao).toLocaleDateString('pt-BR')],
    ['Responsável pela Correção', nc.responsavelCorrecao],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: prazoData,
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
      1: { cellWidth: 120 },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Assinaturas
  if (nc.assinaturas) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('ASSINATURAS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')

    if (nc.assinaturas.fiscal) {
      doc.text('Fiscal:', marginLeft, yPosition)
      yPosition += 6
      doc.text(`Nome: ${nc.assinaturas.fiscal.nome}`, marginLeft + 5, yPosition)
      yPosition += 5
      doc.text(`Cargo: ${nc.assinaturas.fiscal.cargo}`, marginLeft + 5, yPosition)
      yPosition += 5
      doc.text(`Data: ${nc.assinaturas.fiscal.data} às ${nc.assinaturas.fiscal.hora}`, marginLeft + 5, yPosition)
      yPosition += 10
    }

    if (nc.assinaturas.gestor) {
      doc.text('Gestor:', marginLeft, yPosition)
      yPosition += 6
      doc.text(`Nome: ${nc.assinaturas.gestor.nome}`, marginLeft + 5, yPosition)
      yPosition += 5
      doc.text(`Cargo: ${nc.assinaturas.gestor.cargo}`, marginLeft + 5, yPosition)
      yPosition += 5
      doc.text(`Data: ${nc.assinaturas.gestor.data} às ${nc.assinaturas.gestor.hora}`, marginLeft + 5, yPosition)
      yPosition += 10
    }
  }

  // Rodapé
  const footerY = pageHeight - marginBottom
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(marginLeft, footerY - 20, pageWidth - marginRight, footerY - 20)

  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text('LEI Nº 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA', marginLeft, footerY - 15, { align: 'center' })
  doc.text('Normas Aplicáveis: NRs do MTE, ABNT, Lei 14.133/2021', marginLeft, footerY - 10, { align: 'center' })
  const now = new Date()
  doc.text(
    `Gerado em: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`,
    marginLeft,
    footerY - 5,
    { align: 'center' }
  )

  // Frase Final de Governança
  if (yPosition < footerY - 30) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text(
      '"Não conformidade sem norma não existe. Norma sem evidência não vale. Evidência sem PDF não é auditável."',
      marginLeft,
      yPosition,
      { maxWidth: pageWidth - marginLeft - marginRight, align: 'center' }
    )
  }

  // Registrar na Caixa de Saída
  if (typeof window !== 'undefined') {
    try {
      const pdfBlob = doc.output('blob')
      const pdfUrl = URL.createObjectURL(pdfBlob)
      
      registrarDocumentoExpedido(
        {
          tipo: 'pdf',
          categoria: 'nc',
          nome: `NC-${nc.numeroRegistro}.pdf`,
          obraId: nc.obraId,
          obraNome: nc.obraNome,
          usuario: nc.fiscalNome,
          perfil: 'fiscal',
          status: 'gerado',
          url: pdfUrl,
          tamanho: pdfBlob.size,
        },
        '192.168.1.5'
      )
    } catch (error) {
      console.error('Erro ao registrar na Caixa de Saída:', error)
    }
  }

  // Abre o PDF em nova aba
  doc.output('dataurlnewwindow', { filename: `NC-${nc.numeroRegistro}.pdf` })
}

