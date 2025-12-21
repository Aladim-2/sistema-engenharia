// Sistema de persistência de configurações do sistema

export interface ConfiguracaoGeral {
  identidade: {
    nomeOrgao: string
    cnpj: string
    enderecoOficial: string
  }
  interface: {
    darkMode: boolean
    tamanhoFonte: 'pequeno' | 'medio' | 'grande'
  }
  rbac: {
    perfis: {
      administrador: {
        visualizar: boolean
        editar: boolean
        aprovar: boolean
        excluir: boolean
      }
      gestor: {
        visualizar: boolean
        editar: boolean
        aprovar: boolean
        excluir: boolean
      }
      fiscal: {
        visualizar: boolean
        editar: boolean
        aprovar: boolean
        excluir: boolean
      }
      contratada: {
        visualizar: boolean
        editar: boolean
        aprovar: boolean
        excluir: boolean
      }
    }
  }
}

export interface ConfiguracaoDocumentacao {
  numeracao: {
    ativo: boolean
    prefixos: {
      nc: string
      relatorios: string
      rdo: string
      medicao: string
      checklist: string
    }
  }
  assinaturas: {
    icpBrasil: boolean
    rubricaEletronica: boolean
  }
}

export interface ConfiguracaoFiscalizacao {
  alertas: {
    diasAntecedencia: number
    seguroGarantiaVencido: boolean
    ncCritica24h: boolean
    atrasoCronograma5: boolean
  }
  googleDrive: {
    ativo: boolean
    apiKey?: string
    linkDrive?: string
    pastaRaiz?: string
  }
}

export interface ConfiguracaoComprasContratos {
  parametros: {
    regimeExecucao: string
    indicesReajuste: string[]
  }
  integracoes: {
    recomRanfs: boolean
    portalTransparencia: boolean
  }
}

export interface AuditLog {
  id: string
  usuario: string
  perfil: string
  acao: string
  entidade?: string
  detalhes?: string
  ip?: string
  timestamp: string
}

const STORAGE_KEYS = {
  CONFIG_GERAL: 'igec-config-geral',
  CONFIG_DOCUMENTACAO: 'igec-config-documentacao',
  CONFIG_FISCALIZACAO: 'igec-config-fiscalizacao',
  CONFIG_COMPRAS_CONTRATOS: 'igec-config-compras-contratos',
  AUDIT_LOGS: 'igec-audit-logs',
}

// Configurações Gerais
export function getConfiguracaoGeral(): ConfiguracaoGeral {
  if (typeof window === 'undefined') {
    return getDefaultConfigGeral()
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CONFIG_GERAL)
    if (stored) {
      return JSON.parse(stored)
    }
    return getDefaultConfigGeral()
  } catch (error) {
    console.error('Erro ao carregar configuração geral:', error)
    return getDefaultConfigGeral()
  }
}

export function saveConfiguracaoGeral(config: ConfiguracaoGeral, usuario: string, ip?: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG_GERAL, JSON.stringify(config))
    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'alteracao-config-geral',
      entidade: 'configuracao',
      detalhes: 'Configurações gerais atualizadas',
      ip,
    })
  } catch (error) {
    console.error('Erro ao salvar configuração geral:', error)
  }
}

function getDefaultConfigGeral(): ConfiguracaoGeral {
  return {
    identidade: {
      nomeOrgao: 'Secretaria Municipal de Infraestrutura',
      cnpj: '12.345.678/0001-00',
      enderecoOficial: 'Centro Administrativo, Bloco A',
    },
    interface: {
      darkMode: true,
      tamanhoFonte: 'medio',
    },
    rbac: {
      perfis: {
        administrador: {
          visualizar: true,
          editar: true,
          aprovar: true,
          excluir: true,
        },
        gestor: {
          visualizar: true,
          editar: true,
          aprovar: true,
          excluir: false,
        },
        fiscal: {
          visualizar: true,
          editar: true,
          aprovar: false,
          excluir: false,
        },
        contratada: {
          visualizar: true,
          editar: false,
          aprovar: false,
          excluir: false,
        },
      },
    },
  }
}

// Configurações de Documentação
export function getConfiguracaoDocumentacao(): ConfiguracaoDocumentacao {
  if (typeof window === 'undefined') {
    return getDefaultConfigDocumentacao()
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CONFIG_DOCUMENTACAO)
    if (stored) {
      return JSON.parse(stored)
    }
    return getDefaultConfigDocumentacao()
  } catch (error) {
    console.error('Erro ao carregar configuração documentação:', error)
    return getDefaultConfigDocumentacao()
  }
}

export function saveConfiguracaoDocumentacao(config: ConfiguracaoDocumentacao, usuario: string, ip?: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG_DOCUMENTACAO, JSON.stringify(config))
    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'alteracao-config-documentacao',
      entidade: 'configuracao',
      detalhes: 'Configurações de documentação atualizadas',
      ip,
    })
  } catch (error) {
    console.error('Erro ao salvar configuração documentação:', error)
  }
}

function getDefaultConfigDocumentacao(): ConfiguracaoDocumentacao {
  return {
    numeracao: {
      ativo: true,
      prefixos: {
        nc: 'NC-2025-',
        relatorios: 'REL-',
        rdo: 'RDO-',
        medicao: 'MED-',
        checklist: 'CHK-',
      },
    },
    assinaturas: {
      icpBrasil: false,
      rubricaEletronica: true,
    },
  }
}

// Configurações de Fiscalização
export function getConfiguracaoFiscalizacao(): ConfiguracaoFiscalizacao {
  if (typeof window === 'undefined') {
    return getDefaultConfigFiscalizacao()
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CONFIG_FISCALIZACAO)
    if (stored) {
      return JSON.parse(stored)
    }
    return getDefaultConfigFiscalizacao()
  } catch (error) {
    console.error('Erro ao carregar configuração fiscalização:', error)
    return getDefaultConfigFiscalizacao()
  }
}

export function saveConfiguracaoFiscalizacao(config: ConfiguracaoFiscalizacao, usuario: string, ip?: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG_FISCALIZACAO, JSON.stringify(config))
    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'alteracao-config-fiscalizacao',
      entidade: 'configuracao',
      detalhes: 'Configurações de fiscalização atualizadas',
      ip,
    })
  } catch (error) {
    console.error('Erro ao salvar configuração fiscalização:', error)
  }
}

function getDefaultConfigFiscalizacao(): ConfiguracaoFiscalizacao {
  return {
    alertas: {
      diasAntecedencia: 5,
      seguroGarantiaVencido: true,
      ncCritica24h: false,
      atrasoCronograma5: false,
    },
    googleDrive: {
      ativo: true,
      apiKey: '',
      linkDrive: 'https://drive.google.com/drive/folders/...',
      pastaRaiz: 'IGEC_OBRAS_2025',
    },
  }
}

// Configurações de Compras & Contratos
export function getConfiguracaoComprasContratos(): ConfiguracaoComprasContratos {
  if (typeof window === 'undefined') {
    return getDefaultConfigComprasContratos()
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.CONFIG_COMPRAS_CONTRATOS)
    if (stored) {
      return JSON.parse(stored)
    }
    return getDefaultConfigComprasContratos()
  } catch (error) {
    console.error('Erro ao carregar configuração compras contratos:', error)
    return getDefaultConfigComprasContratos()
  }
}

export function saveConfiguracaoComprasContratos(
  config: ConfiguracaoComprasContratos,
  usuario: string,
  ip?: string
): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG_COMPRAS_CONTRATOS, JSON.stringify(config))
    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'alteracao-config-compras-contratos',
      entidade: 'configuracao',
      detalhes: 'Configurações de compras e contratos atualizadas',
      ip,
    })
  } catch (error) {
    console.error('Erro ao salvar configuração compras contratos:', error)
  }
}

function getDefaultConfigComprasContratos(): ConfiguracaoComprasContratos {
  return {
    parametros: {
      regimeExecucao: 'Empreitada Preço Global',
      indicesReajuste: ['INCC', 'IPCA', 'IGP-M'],
    },
    integracoes: {
      recomRanfs: false,
      portalTransparencia: false,
    },
  }
}

// Logs de Auditoria
export function logAuditoria(log: Omit<AuditLog, 'id' | 'timestamp'>): void {
  if (typeof window === 'undefined') return
  try {
    const logs = getAllAuditLogs()
    const novoLog: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...log,
      timestamp: new Date().toISOString(),
    }
    logs.unshift(novoLog)
    // Manter apenas os últimos 1000 logs
    if (logs.length > 1000) {
      logs.splice(1000)
    }
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs))
  } catch (error) {
    console.error('Erro ao registrar log de auditoria:', error)
  }
}

export function getAllAuditLogs(): AuditLog[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error('Erro ao carregar logs de auditoria:', error)
    return []
  }
}

export function getRecentAuditLogs(limit: number = 10): AuditLog[] {
  return getAllAuditLogs().slice(0, limit)
}

// Backup e Restauração
export function gerarBackup(): string {
  if (typeof window === 'undefined') return ''
  try {
    const backup = {
      versao: '2.5.0',
      data: new Date().toISOString(),
      dados: {
        obras: localStorage.getItem('obras') || '[]',
        contratos: localStorage.getItem('contratos') || '[]',
        medicoes: localStorage.getItem('medicoes') || '[]',
        ncs: localStorage.getItem('nao-conformidades') || '[]',
        checklists: localStorage.getItem('checklists') || '[]',
        responsaveis: localStorage.getItem('responsaveis') || '[]',
        configGeral: localStorage.getItem(STORAGE_KEYS.CONFIG_GERAL) || '{}',
        configDocumentacao: localStorage.getItem(STORAGE_KEYS.CONFIG_DOCUMENTACAO) || '{}',
        configFiscalizacao: localStorage.getItem(STORAGE_KEYS.CONFIG_FISCALIZACAO) || '{}',
        configComprasContratos: localStorage.getItem(STORAGE_KEYS.CONFIG_COMPRAS_CONTRATOS) || '{}',
      },
    }
    return JSON.stringify(backup, null, 2)
  } catch (error) {
    console.error('Erro ao gerar backup:', error)
    return ''
  }
}

export function restaurarBackup(backupJson: string, usuario: string, ip?: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const backup = JSON.parse(backupJson)
    if (!backup.versao || !backup.dados) {
      throw new Error('Formato de backup inválido')
    }

    // Restaurar dados
    Object.keys(backup.dados).forEach((key) => {
      if (key.startsWith('config')) {
        const storageKey = `igec-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`
        localStorage.setItem(storageKey, backup.dados[key])
      } else {
        localStorage.setItem(key, backup.dados[key])
      }
    })

    logAuditoria({
      usuario,
      perfil: 'administrador',
      acao: 'restauracao-backup',
      entidade: 'sistema',
      detalhes: `Backup versão ${backup.versao} restaurado`,
      ip,
    })

    return true
  } catch (error) {
    console.error('Erro ao restaurar backup:', error)
    return false
  }
}




