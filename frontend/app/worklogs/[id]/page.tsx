import { getWorklogById, getWorklogs } from '@/lib/mock-data'
import { notFound } from 'next/navigation'
import { WorklogDetailsClient } from '@/components/worklogs/worklog-details-client'

interface WorklogDetailsPageProps {
  params: Promise<{ id: string }>
}

export async function generateStaticParams() {
  const worklogs = getWorklogs()
  return worklogs.map((w) => ({
    id: w.id,
  }))
}

export default async function WorklogDetailsPage({ params }: WorklogDetailsPageProps) {
  const { id } = await params
  const worklog = getWorklogById(id)

  if (!worklog) {
    notFound()
  }

  return <WorklogDetailsClient initialWorklog={worklog} />
}
