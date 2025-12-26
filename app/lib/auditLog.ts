// Sistema de auditoria para ações do sistema

export interface AuditLog {
  id: string
  userId: string
  userProfile: 'gestor' | 'fiscal'
  action: 'exclusao' | 'arquivamento' | 'criacao' | 'edicao' | 'validacao' | 'homologacao' | 'visualizacao'
  entityType: 'obra' | 'documento' | 'diario' | 'medicao' | 'nc'
  entityId: string
  entityName?: string
  details?: string
  timestamp: string
  ipAddress?: string
}

const STORAGE_KEY = 'sigef-audit-logs'

export function saveAuditLog(log: AuditLog): void {
  if (typeof window === 'undefined') return

  try {
    const logs = getAllAuditLogs()
    logs.push(log)
    // Manter apenas os últimos 1000 logs
    const limitedLogs = logs.slice(-1000)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedLogs))
  } catch (error) {
    console.error('Erro ao salvar log de auditoria:', error)
  }
}

export function getAllAuditLogs(): AuditLog[] {
  if (typeof window === 'undefined') return []

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error('Erro ao buscar logs de auditoria:', error)
    return []
  }
}

export function getAuditLogsByEntity(entityType: string, entityId: string): AuditLog[] {
  if (typeof window === 'undefined') return []

  try {
    const logs = getAllAuditLogs()
    return logs.filter((log) => log.entityType === entityType && log.entityId === entityId)
  } catch (error) {
    console.error('Erro ao buscar logs da entidade:', error)
    return []
  }
}















