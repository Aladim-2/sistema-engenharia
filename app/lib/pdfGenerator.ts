// Gerador de PDF oficial para Diário de Obra (normatizado ABNT)

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { DiarioObra } from './types'
import { getWork, getWorkFacts } from './storage'

interface PDFOptions {
  obra: NonNullable<ReturnType<typeof getWork>>
  facts: ReturnType<typeof getWorkFacts>
  diario: DiarioObra
}

export function generateDiarioPDF({ obra, facts, diario }: PDFOptions): void {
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
  const drawHeader = () => {
    // Logomarca (placeholder - substituir por imagem real)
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

    // Informações da obra
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Obra: ${obra?.nome || 'N/A'}`, marginLeft, 35)
    doc.text(
      `Contrato: ${facts?.contract?.number || 'N/A'}`,
      pageWidth - marginRight,
      35,
      { align: 'right' }
    )
    doc.text(
      `Diário Nº: ${diario.id.substring(diario.id.length - 8)}`,
      marginLeft,
      42
    )
    doc.text(
      `Data: ${new Date(diario.dataRegistro).toLocaleDateString('pt-BR')}`,
      pageWidth - marginRight,
      42,
      { align: 'right' }
    )

    // Segunda linha divisória
    doc.line(marginLeft, 48, pageWidth - marginRight, 48)

    return 52 // Retorna posição Y após cabeçalho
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

    // Responsável técnico
    doc.text(
      `Responsável: ${diario.fiscalResponsavel}`,
      marginLeft,
      footerY - 5
    )

    // Data e hora de emissão
    const now = new Date()
    doc.text(
      `Emitido em: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`,
      pageWidth - marginRight,
      footerY - 5,
      { align: 'right' }
    )
  }

  // Função para adicionar nova página
  const addNewPage = (pageNumber: number) => {
    doc.addPage()
    yPosition = drawHeader()
    drawFooter(pageNumber, 0) // Total será atualizado depois
  }

  // Desenhar cabeçalho na primeira página
  yPosition = drawHeader()

  // TÍTULO PRINCIPAL (varia conforme o tipo)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  let titulo = 'DIÁRIO DE OBRA'
  if (diario.tipo === 'semanal') {
    titulo = 'DIÁRIO DE OBRA SEMANAL'
  } else if (diario.tipo === 'mensal') {
    titulo = 'DIÁRIO DE OBRA MENSAL'
  }
  doc.text(titulo, pageWidth / 2, yPosition, { align: 'center' })
  yPosition += 10

  // Informação do período consolidado (para semanais e mensais)
  if (diario.tipo === 'semanal' && diario.periodoInicio && diario.periodoFim) {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `Período: ${new Date(diario.periodoInicio).toLocaleDateString('pt-BR')} a ${new Date(diario.periodoFim).toLocaleDateString('pt-BR')}`,
      pageWidth / 2,
      yPosition,
      { align: 'center' }
    )
    yPosition += 6
  } else if (diario.tipo === 'mensal' && diario.mesAno) {
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `Mês/Ano: ${new Date(diario.mesAno + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}`,
      pageWidth / 2,
      yPosition,
      { align: 'center' }
    )
    yPosition += 6
  }

  // BLOCO A - IDENTIFICAÇÃO
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('A. IDENTIFICAÇÃO', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  const identificacao = [
    ['Data do Diário', new Date(diario.dataRegistro).toLocaleDateString('pt-BR')],
    ['Hora Inicial', diario.horaInicial || 'N/A'],
    ['Hora Final', diario.horaFinal || 'N/A'],
    ['Período', diario.periodo === 'manha' ? 'Manhã' : diario.periodo === 'tarde' ? 'Tarde' : 'Integral'],
    ['Local da Obra', diario.localObra || obra?.local || 'N/A'],
    ['Número do Contrato', diario.numeroContrato || facts?.contract?.number || 'N/A'],
    ['Nome da Obra', diario.nomeObra || obra?.nome || 'N/A'],
    ['Gestor', diario.nomeGestor || 'N/A'],
    ['Fiscal Responsável', diario.fiscalResponsavel],
    ['CREA/ART', diario.creaArt || 'N/A'],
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

  yPosition = (doc as any).lastAutoTable.finalY + 10

  // Verificar se precisa de nova página
  if (yPosition > pageHeight - marginBottom - 30) {
    addNewPage(2)
  }

  // BLOCO B - EXECUÇÃO DOS SERVIÇOS
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('B. EXECUÇÃO DOS SERVIÇOS', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  
  if (diario.tipo === 'diario') {
    doc.text('Serviços Executados no Dia:', marginLeft, yPosition)
  } else {
    doc.text('Síntese da Execução (Consolidada):', marginLeft, yPosition)
  }
  yPosition += 6

  // Texto longo com quebra de linha
  const servicosText = diario.sinteseExecucao || diario.servicosExecutados || 'N/A'
  const servicosLines = doc.splitTextToSize(servicosText, contentWidth)
  doc.text(servicosLines, marginLeft, yPosition)
  yPosition += servicosLines.length * 5 + 5

  // Para semanais e mensais, mostrar lista de diários vinculados
  if ((diario.tipo === 'semanal' || diario.tipo === 'mensal') && diario.diariosVinculados) {
    yPosition += 5
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('Diários Vinculados:', marginLeft, yPosition)
    yPosition += 6
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(`${diario.diariosVinculados.length} diário(s) diário(s) consolidado(s)`, marginLeft, yPosition)
    yPosition += 8
  }

  if (diario.quantitativosRelevantes) {
    doc.text('Quantitativos Executados:', marginLeft, yPosition)
    yPosition += 6
    const quantitativosLines = doc.splitTextToSize(diario.quantitativosRelevantes, contentWidth)
    doc.text(quantitativosLines, marginLeft, yPosition)
    yPosition += quantitativosLines.length * 5 + 5
  }

  if (diario.frentesTrabalho || diario.localFrenteServico) {
    doc.text(`Frentes de Trabalho: ${diario.frentesTrabalho || diario.localFrenteServico}`, marginLeft, yPosition)
    yPosition += 6
  }

  if (diario.equipamentosUtilizados || diario.equipamentosUso) {
    doc.text('Equipamentos Utilizados:', marginLeft, yPosition)
    yPosition += 6
    const equipamentosLines = doc.splitTextToSize(
      diario.equipamentosUtilizados || diario.equipamentosUso || '',
      contentWidth
    )
    doc.text(equipamentosLines, marginLeft, yPosition)
    yPosition += equipamentosLines.length * 5 + 5
  }

  if (diario.materiaisEmpregados) {
    doc.text('Materiais Empregados:', marginLeft, yPosition)
    yPosition += 6
    const materiaisLines = doc.splitTextToSize(diario.materiaisEmpregados, contentWidth)
    doc.text(materiaisLines, marginLeft, yPosition)
    yPosition += materiaisLines.length * 5 + 5
  }

  // Verificar se precisa de nova página
  if (yPosition > pageHeight - marginBottom - 30) {
    addNewPage(3)
  }

  // BLOCO C - MÃO DE OBRA
  if (diario.equipePresente) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('C. MÃO DE OBRA', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const maoObraLines = doc.splitTextToSize(diario.equipePresente, contentWidth)
    doc.text(maoObraLines, marginLeft, yPosition)
    yPosition += maoObraLines.length * 5 + 10

    if (yPosition > pageHeight - marginBottom - 30) {
      addNewPage(4)
    }
  }

  // BLOCO D - CONDIÇÕES OPERACIONAIS
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('D. CONDIÇÕES OPERACIONAIS', marginLeft, yPosition)
  yPosition += 8

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  if (diario.condicoesClimaticas || diario.clima) {
    doc.text(`Condições Climáticas: ${diario.condicoesClimaticas || diario.clima}`, marginLeft, yPosition)
    yPosition += 6
  }

  if (diario.condicoesAmbientais) {
    doc.text('Condições Ambientais:', marginLeft, yPosition)
    yPosition += 6
    const condicoesLines = doc.splitTextToSize(diario.condicoesAmbientais, contentWidth)
    doc.text(condicoesLines, marginLeft, yPosition)
    yPosition += condicoesLines.length * 5 + 5
  }

  if (diario.interrupcoesParalisacoes || diario.interferenciasParalisacoes) {
    doc.text('Interrupções ou Paralisações:', marginLeft, yPosition)
    yPosition += 6
    const paralisaçõesLines = doc.splitTextToSize(
      diario.interrupcoesParalisacoes || diario.interferenciasParalisacoes || '',
      contentWidth
    )
    doc.text(paralisaçõesLines, marginLeft, yPosition)
    yPosition += paralisaçõesLines.length * 5 + 5
  }

  if (diario.justificativaParalisacao) {
    doc.text('Justificativa da Paralisação:', marginLeft, yPosition)
    yPosition += 6
    const justificativaLines = doc.splitTextToSize(diario.justificativaParalisacao, contentWidth)
    doc.text(justificativaLines, marginLeft, yPosition)
    yPosition += justificativaLines.length * 5 + 5
  }

  if (yPosition > pageHeight - marginBottom - 30) {
    addNewPage(5)
  }

  // BLOCO E - OCORRÊNCIAS E NÃO CONFORMIDADES
  if (
    diario.ocorrenciasTecnicas ||
    diario.ocorrenciasAdministrativas ||
    diario.houveNC
  ) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('E. OCORRÊNCIAS E NÃO CONFORMIDADES', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')

    if (diario.ocorrenciasTecnicas) {
      doc.text('Ocorrências Técnicas:', marginLeft, yPosition)
      yPosition += 6
      const ocorrenciasLines = doc.splitTextToSize(diario.ocorrenciasTecnicas, contentWidth)
      doc.text(ocorrenciasLines, marginLeft, yPosition)
      yPosition += ocorrenciasLines.length * 5 + 5
    }

    if (diario.ocorrenciasAdministrativas) {
      doc.text('Ocorrências Administrativas:', marginLeft, yPosition)
      yPosition += 6
      const ocorrenciasAdmLines = doc.splitTextToSize(
        diario.ocorrenciasAdministrativas,
        contentWidth
      )
      doc.text(ocorrenciasAdmLines, marginLeft, yPosition)
      yPosition += ocorrenciasAdmLines.length * 5 + 5
    }

    if (diario.naoConformidadesDetectadas) {
      doc.text('Não Conformidades Detectadas:', marginLeft, yPosition)
      yPosition += 6
      const ncLines = doc.splitTextToSize(diario.naoConformidadesDetectadas, contentWidth)
      doc.text(ncLines, marginLeft, yPosition)
      yPosition += ncLines.length * 5 + 5
    }

    if (diario.acoesCorretivasPropostas) {
      doc.text('Ações Corretivas Propostas:', marginLeft, yPosition)
      yPosition += 6
      const acoesLines = doc.splitTextToSize(diario.acoesCorretivasPropostas, contentWidth)
      doc.text(acoesLines, marginLeft, yPosition)
      yPosition += acoesLines.length * 5 + 5
    }

    if (diario.houveNC) {
      doc.text('Houve Não Conformidade: SIM', marginLeft, yPosition)
      yPosition += 6
      if (diario.ncId) {
        doc.text(`NC Vinculada: ${diario.ncId}`, marginLeft, yPosition)
        yPosition += 6
      }
    }

    if (yPosition > pageHeight - marginBottom - 30) {
      addNewPage(6)
    }
  }

  // BLOCO F - DOCUMENTOS E ANEXOS
  if (diario.fotos && diario.fotos.length > 0) {
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('F. DOCUMENTOS E ANEXOS', marginLeft, yPosition)
    yPosition += 8

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Fotos anexadas: ${diario.fotos.length}`, marginLeft, yPosition)
    yPosition += 6

    if (diario.videos && diario.videos.length > 0) {
      doc.text(`Vídeos anexados: ${diario.videos.length}`, marginLeft, yPosition)
      yPosition += 6
    }

    if (diario.croquis && diario.croquis.length > 0) {
      doc.text(`Croquis anexados: ${diario.croquis.length}`, marginLeft, yPosition)
      yPosition += 6
    }

    if (yPosition > pageHeight - marginBottom - 30) {
      addNewPage(7)
    }
  }

  // BLOCO G - ASSINATURA E RESPONSABILIDADE
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('G. ASSINATURA E RESPONSABILIDADE', marginLeft, yPosition)
  yPosition += 15

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  // Linha para assinatura do fiscal
  doc.line(marginLeft, yPosition, marginLeft + 80, yPosition)
  doc.text('Fiscal Responsável', marginLeft, yPosition + 5)
  if (diario.assinaturaFiscal) {
    doc.text(diario.assinaturaFiscal, marginLeft, yPosition - 2)
  }

  // Linha para assinatura do gestor
  doc.line(pageWidth - marginRight - 80, yPosition, pageWidth - marginRight, yPosition)
  doc.text('Gestor', pageWidth - marginRight - 80, yPosition + 5)
  if (diario.assinaturaGestor) {
    doc.text(diario.assinaturaGestor, pageWidth - marginRight - 80, yPosition - 2)
  }

  yPosition += 15

  // Data e hora da oficialização
  if (diario.status === 'validado' || diario.status === 'assinado') {
    doc.text(
      `Oficializado em: ${new Date(diario.updatedAt).toLocaleDateString('pt-BR')} às ${new Date(diario.updatedAt).toLocaleTimeString('pt-BR')}`,
      marginLeft,
      yPosition
    )
  }

  // Atualizar número total de páginas em todos os rodapés
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    drawFooter(i, totalPages)
  }

  // Salvar PDF
  const fileName = `Diario_Obra_${obra?.nome?.replace(/\s+/g, '_')}_${new Date(diario.dataRegistro).toISOString().split('T')[0]}.pdf`
  doc.save(fileName)
}

