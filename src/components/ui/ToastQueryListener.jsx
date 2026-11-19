'use client'

import { useEffect, useRef } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ui/ToastProvider'

const PRESET_MESSAGES = {
  created: {
    type: 'success',
    title: 'Asset Registered',
    getMessage: (params) =>
      params.get('tag')
        ? `Added new inventory record (${params.get('tag')}).`
        : 'New inventory record has been saved.',
  },
  updated: {
    type: 'success',
    title: 'Changes Saved',
    getMessage: () => 'Inventory record has been updated.',
  },
  warning: {
    type: 'warning',
    title: 'Attention Required',
    getMessage: (params) => params.get('msg') || 'Check the updated stock or status.',
  },
  error: {
    type: 'error',
    title: 'Action Failed',
    getMessage: (params) => params.get('msg') || 'Unable to complete the requested operation.',
  },
}

export default function ToastQueryListener() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const handledRef = useRef('')

  useEffect(() => {
    const toastKey = searchParams.get('toast')
    if (!toastKey) return

    const signature = `${pathname}?${searchParams.toString()}`
    if (handledRef.current === signature) return
    handledRef.current = signature

    const preset = PRESET_MESSAGES[toastKey]
    if (preset) {
      toast({
        type: preset.type,
        title: preset.title,
        message: preset.getMessage(searchParams),
      })
    }

    const nextParams = new URLSearchParams(searchParams.toString())
    nextParams.delete('toast')
    nextParams.delete('tag')
    nextParams.delete('msg')
    const queryString = nextParams.toString()
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false })
  }, [pathname, searchParams, router, toast])

  return null
}