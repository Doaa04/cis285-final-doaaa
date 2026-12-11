'use client'

import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useToast } from '@/components/ui/use-toast'
import { Group } from '@/generated/prisma/client'
import { trpc } from '@/trpc/client'
import { Loader2, Lock } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export function CloseGroupButton({ group }: { group: Group }) {
  const { mutateAsync } = trpc.groups.close.useMutation()
  const utils = trpc.useUtils()
  const t = useTranslations('CloseGroupButton')
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const close = async () => {
    setIsSubmitting(true)
    try {
      await mutateAsync({ groupId: group.id })
      await utils.groups.invalidate()
    } catch {
      toast({
        title: t('ErrorToast.title'),
        description: t('ErrorToast.description'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="destructive">
          <Lock className="w-4 h-4 mr-2" />
          {t('title')}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <div className="flex flex-col gap-3">
          <p className="text-sm">{t('description')}</p>
          <Button
            variant="destructive"
            onClick={close}
            disabled={isSubmitting}
          >
            {isSubmitting && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            {t('confirm')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
