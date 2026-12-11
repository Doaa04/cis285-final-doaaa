'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { trpc } from '@/trpc/client'
import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useCurrentGroup } from './current-group-context'

export function ClosedGroupNotice() {
  const { group } = useCurrentGroup()
  const t = useTranslations('ClosedGroupNotice')
  const { toast } = useToast()
  const { mutateAsync } = trpc.groups.reopen.useMutation()
  const utils = trpc.useUtils()
  const [isReopening, setIsReopening] = useState(false)

  if (!group?.closedAt) return null

  const reopen = async () => {
    setIsReopening(true)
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
      setIsReopening(false)
    }
  }

  return (
    <Card className="mb-4 border-amber-600">
      <CardHeader>
        <CardTitle className="text-amber-700">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={reopen} disabled={isReopening}>
          {isReopening && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {t('reopen')}
        </Button>
      </CardContent>
    </Card>
  )
}
