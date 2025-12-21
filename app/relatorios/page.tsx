'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useProfile } from '../contexts/ProfileContext'

export default function Relatorios() {
  const router = useRouter()
  const { profile } = useProfile()

  useEffect(() => {
    if (profile === 'gestor') {
      router.replace('/relatorios/gerenciais')
    } else {
      router.replace('/acessar')
    }
  }, [profile, router])

  return null
}

