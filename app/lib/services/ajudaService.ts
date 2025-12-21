// Serviço real de Ajuda/Tutorial - NENHUMA FUNÇÃO MOCKADA

import { logAuditoria } from '../configStorage'

export interface Tutorial {
  id: string
  titulo: string
  descricao: string
  categoria: 'perfil' | 'registro' | 'configuracoes' | 'medicao' | 'fiscalizacao' | 'recom' | 'geral'
  conteudo: string // HTML ou markdown
  passos: Array<{
    numero: number
    titulo: string
    descricao: string
    imagem?: string
  }>
  tags: string[]
  versao: string
  dataCriacao: string
  dataAtualizacao: string
}

export interface FAQ {
  id: string
  pergunta: string
  resposta: string
  categoria: string
  tags: string[]
  visualizacoes: number
  util: number
  naoUtil: number
}

export interface Duvida {
  id: string
  usuario: string
  perfil: string
  pergunta: string
  categoria: string
  status: 'aberta' | 'respondida' | 'fechada'
  resposta?: string
  dataCriacao: string
  dataResposta?: string
}

const STORAGE_KEYS = {
  TUTORIAIS: 'igec-tutoriais',
  FAQ: 'igec-faq',
  DUVIDAS: 'igec-duvidas',
}

// Listar tutoriais
export function listarTutoriais(filtros?: {
  categoria?: string
  tag?: string
}): Tutorial[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.TUTORIAIS)
    let tutoriais: Tutorial[] = stored ? JSON.parse(stored) : []
    
    if (filtros) {
      if (filtros.categoria) {
        tutoriais = tutoriais.filter((t) => t.categoria === filtros.categoria)
      }
      if (filtros.tag) {
        tutoriais = tutoriais.filter((t) => t.tags.includes(filtros.tag!))
      }
    }
    
    return tutoriais
  } catch (error) {
    console.error('Erro ao listar tutoriais:', error)
    return []
  }
}

// Buscar tutorial por palavra-chave
export function buscarTutorial(palavraChave: string): Tutorial[] {
  const tutoriais = listarTutoriais()
  const palavra = palavraChave.toLowerCase()
  
  return tutoriais.filter(
    (t) =>
      t.titulo.toLowerCase().includes(palavra) ||
      t.descricao.toLowerCase().includes(palavra) ||
      t.tags.some((tag) => tag.toLowerCase().includes(palavra)) ||
      t.conteudo.toLowerCase().includes(palavra)
  )
}

// Listar FAQ
export function listarFAQ(filtros?: {
  categoria?: string
  tag?: string
}): FAQ[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FAQ)
    let faqs: FAQ[] = stored ? JSON.parse(stored) : []
    
    if (filtros) {
      if (filtros.categoria) {
        faqs = faqs.filter((f) => f.categoria === filtros.categoria)
      }
      if (filtros.tag) {
        faqs = faqs.filter((f) => f.tags.includes(filtros.tag!))
      }
    }
    
    return faqs.sort((a, b) => b.visualizacoes - a.visualizacoes)
  } catch (error) {
    console.error('Erro ao listar FAQ:', error)
    return []
  }
}

// Buscar FAQ
export function buscarFAQ(palavraChave: string): FAQ[] {
  const faqs = listarFAQ()
  const palavra = palavraChave.toLowerCase()
  
  return faqs.filter(
    (f) =>
      f.pergunta.toLowerCase().includes(palavra) ||
      f.resposta.toLowerCase().includes(palavra) ||
      f.tags.some((tag) => tag.toLowerCase().includes(palavra))
  )
}

// Registrar visualização de FAQ
export function registrarVisualizacaoFAQ(faqId: string): void {
  if (typeof window === 'undefined') return
  
  try {
    const faqs = listarFAQ()
    const index = faqs.findIndex((f) => f.id === faqId)
    
    if (index >= 0) {
      faqs[index].visualizacoes++
      localStorage.setItem(STORAGE_KEYS.FAQ, JSON.stringify(faqs))
    }
  } catch (error) {
    console.error('Erro ao registrar visualização:', error)
  }
}

// Enviar dúvida
export function enviarDuvida(
  duvida: Omit<Duvida, 'id' | 'dataCriacao' | 'status'>,
  ip?: string
): Duvida {
  if (typeof window === 'undefined') {
    throw new Error('Storage não disponível')
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.DUVIDAS)
    const duvidas: Duvida[] = stored ? JSON.parse(stored) : []
    
    const novaDuvida: Duvida = {
      ...duvida,
      id: `duvida-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'aberta',
      dataCriacao: new Date().toISOString(),
    }
    
    duvidas.push(novaDuvida)
    localStorage.setItem(STORAGE_KEYS.DUVIDAS, JSON.stringify(duvidas))
    
    logAuditoria({
      usuario: duvida.usuario,
      perfil: duvida.perfil,
      acao: 'duvida-enviada',
      entidade: 'ajuda',
      detalhes: `Dúvida sobre ${duvida.categoria}`,
      ip,
    })
    
    return novaDuvida
  } catch (error) {
    console.error('Erro ao enviar dúvida:', error)
    throw error
  }
}

// Listar dúvidas
export function listarDuvidas(filtros?: {
  usuario?: string
  status?: string
  categoria?: string
}): Duvida[] {
  if (typeof window === 'undefined') return []
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.DUVIDAS)
    let duvidas: Duvida[] = stored ? JSON.parse(stored) : []
    
    if (filtros) {
      if (filtros.usuario) {
        duvidas = duvidas.filter((d) => d.usuario === filtros.usuario)
      }
      if (filtros.status) {
        duvidas = duvidas.filter((d) => d.status === filtros.status)
      }
      if (filtros.categoria) {
        duvidas = duvidas.filter((d) => d.categoria === filtros.categoria)
      }
    }
    
    return duvidas.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime())
  } catch (error) {
    console.error('Erro ao listar dúvidas:', error)
    return []
  }
}

// Inicializar FAQ padrão
export function inicializarFAQPadrao(): void {
  if (typeof window === 'undefined') return
  
  const faqsExistentes = listarFAQ()
  if (faqsExistentes.length > 0) return // Já inicializado
  
  const faqsPadrao: FAQ[] = [
    {
      id: 'faq-1',
      pergunta: 'Como recuperar uma NC excluída?',
      resposta: 'Por segurança e auditoria, NCs não podem ser excluídas permanentemente pelo usuário, apenas arquivadas. Contate o Admin.',
      categoria: 'nc',
      tags: ['nc', 'exclusão', 'recuperação'],
      visualizacoes: 0,
      util: 0,
      naoUtil: 0,
    },
    {
      id: 'faq-2',
      pergunta: 'Onde configuro o token do Google Drive?',
      resposta: 'Acesse a aba "Fiscalização" no módulo de Configurações e habilite a integração.',
      categoria: 'configuracoes',
      tags: ['google-drive', 'configuração', 'integração'],
      visualizacoes: 0,
      util: 0,
      naoUtil: 0,
    },
    {
      id: 'faq-3',
      pergunta: 'Como adicionar um novo modelo de documento?',
      resposta: 'Na aba "Documentação" das Configurações, você pode baixar os modelos padrão. Para adicionar novos, contate o suporte.',
      categoria: 'configuracoes',
      tags: ['modelo', 'documento', 'template'],
      visualizacoes: 0,
      util: 0,
      naoUtil: 0,
    },
  ]
  
  try {
    localStorage.setItem(STORAGE_KEYS.FAQ, JSON.stringify(faqsPadrao))
  } catch (error) {
    console.error('Erro ao inicializar FAQ:', error)
  }
}




