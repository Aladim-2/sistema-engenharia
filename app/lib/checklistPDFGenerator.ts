// Gerador de PDF oficial para Checklist (conforme ABNT e Lei 14.133/2021)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { Checklist, Work } from './types'
import { getWork, getWorkFacts } from './storage'

interface ChecklistPDFOptions {
  checklist: Checklist
  obra: NonNullable<ReturnType<typeof getWork>>
  facts: ReturnType<typeof getWorkFacts>
}

export function generateChecklistPDF({ checklist, obra, facts }: ChecklistPDFOptions): void {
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
  doc.text('CHECKLIST DE INSPEÇÃO TÉCNICA', marginLeft, yPosition, { align: 'center' })
  yPosition += 8

  // Identificação da Obra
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
    ['Ambiente/Local da Inspeção', checklist.ambienteLocal || '-'],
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

  // Identificação do Checklist
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('2. IDENTIFICAÇÃO DO CHECKLIST', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const checklistData = [
    ['Número de Registro', checklist.numeroRegistro],
    ['Modelo de Inspeção', checklist.modeloInspecaoTitulo],
    ['Data da Inspeção', new Date(checklist.dataInspecao).toLocaleDateString('pt-BR')],
    ['Fiscal Responsável', checklist.fiscalNome],
  ]

  autoTable(doc, {
    startY: yPosition,
    body: checklistData,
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

  // Normas e EMRs Aplicáveis
  if (checklist.normasAplicaveis.length > 0 || checklist.emrsAplicaveis.length > 0) {
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('3. NORMAS E EMRs APLICÁVEIS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const normasData: string[][] = []
    checklist.normasAplicaveis.forEach((norma) => {
      normasData.push(['Norma', norma])
    })
    checklist.emrsAplicaveis.forEach((emr) => {
      normasData.push(['EMR', emr])
    })

    if (normasData.length > 0) {
      autoTable(doc, {
        startY: yPosition,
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
          0: { cellWidth: 40, fontStyle: 'bold' },
          1: { cellWidth: 130 },
        },
      })

      yPosition = (doc as any).lastAutoTable.finalY + 10
    }
  }

  // Itens do Checklist
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('4. ITENS VERIFICADOS', marginLeft, yPosition)
  yPosition += 8

  const itensData = checklist.itens.map((item, index) => {
    const status =
      item.status === 'conforme'
        ? 'CONFORME'
        : item.status === 'nao-conforme'
        ? 'NÃO CONFORME'
        : 'NÃO APLICÁVEL'
    return [
      String(index + 1),
      item.descricao,
      status,
      item.observacao || '-',
    ]
  })

  autoTable(doc, {
    startY: yPosition,
    head: [['#', 'Descrição do Item', 'Status', 'Observação']],
    body: itensData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 58, 138],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 8,
    },
    bodyStyles: { fontSize: 8, cellPadding: 3 },
    margin: { left: marginLeft, right: marginRight },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 80 },
      2: { cellWidth: 30, halign: 'center' },
      3: { cellWidth: 50 },
    },
  })

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Observações Gerais
  if (checklist.observacoesGerais) {
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('5. OBSERVAÇÕES GERAIS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const obsLines = doc.splitTextToSize(checklist.observacoesGerais, pageWidth - marginLeft - marginRight)
    doc.text(obsLines, marginLeft, yPosition)
    yPosition += obsLines.length * 5 + 10
  }

  // Assinatura
  if (checklist.assinaturaInspetor) {
    if (yPosition > pageHeight - 50) {
      doc.addPage()
      yPosition = marginTop
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('6. ASSINATURA DO INSPETOR / RESPONSÁVEL TÉCNICO', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`Nome: ${checklist.assinaturaInspetor.nome}`, marginLeft, yPosition)
    yPosition += 6
    doc.text(`Cargo: ${checklist.assinaturaInspetor.cargo}`, marginLeft, yPosition)
    if (checklist.assinaturaInspetor.crea) {
      yPosition += 6
      doc.text(`CREA: ${checklist.assinaturaInspetor.crea}`, marginLeft, yPosition)
    }
    yPosition += 6
    doc.text(
      `Data: ${checklist.assinaturaInspetor.data} às ${checklist.assinaturaInspetor.hora}`,
      marginLeft,
      yPosition
    )
    yPosition += 15

    // Espaço para assinatura
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.5)
    doc.rect(marginLeft, yPosition, pageWidth - marginLeft - marginRight, 30)
    yPosition += 35
  }

  // Rodapé (ABNT)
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

  // Numeração de páginas (ABNT)
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - marginRight, pageHeight - 10, { align: 'right' })
  }

  // Frase Final de Governança
  if (yPosition < footerY - 30) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'italic')
    doc.setTextColor(100, 100, 100)
    doc.text(
      '"Checklist não é formulário. Checklist é evidência técnica, legal e auditável."',
      marginLeft,
      yPosition,
      { maxWidth: pageWidth - marginLeft - marginRight, align: 'center' }
    )
  }

  // Registrar na Caixa de Saída
  if (typeof window !== 'undefined') {
    try {
      import('./services/caixaSaidaService').then(({ registrarDocumentoExpedido }) => {
        const pdfBlob = doc.output('blob')
        const pdfUrl = URL.createObjectURL(pdfBlob)
        
        registrarDocumentoExpedido(
          {
            tipo: 'pdf',
            categoria: 'checklist',
            nome: `Checklist-${checklist.numeroRegistro}.pdf`,
            obraId: checklist.obraId,
            obraNome: checklist.obraNome,
            usuario: checklist.fiscalNome,
            perfil: 'fiscal',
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

  // Abre o PDF em nova aba
  doc.output('dataurlnewwindow', { filename: `Checklist-${checklist.numeroRegistro}.pdf` })
}

