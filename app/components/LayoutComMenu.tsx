'use client'

import { useProfile } from '../contexts/ProfileContext'
import MenuGestor from './MenuGestor'
import MenuFiscal from './MenuFiscal'
import { useRouter } from 'next/navigation'
import { useEffect, ReactNode } from 'react'

export default function LayoutComMenu({ children }: { children: ReactNode }) {
  const { profile } = useProfile()

  // Usar 'gestor' como padrão se não houver perfil definido (modo desenvolvimento)
  const currentProfile = profile || 'gestor'

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {currentProfile === 'gestor' ? <MenuGestor /> : <MenuFiscal />}
      {children}
    </div>
  )
}

