'use client'

import { useState } from 'react'
import { Worklog, Freelancer } from '@/lib/types'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Collapsible,
  CollapsibleContent,
} from '@/components/ui/collapsible'
import { ChevronDown } from 'lucide-react'

interface FreelancerSectionProps {
  freelancer: Freelancer
  worklogs: Worklog[]
  isFreelancerExcluded: boolean
  includedCount: number
  freelancerTotal: number
  excludedWorklogIds: Set<string>
  onExcludeFreelancer: (id: string, excluded: boolean) => void
  onExcludeWorklog: (id: string, excluded: boolean) => void
  formatCurrency: (amount: number) => string
}

export function FreelancerSection({
  freelancer,
  worklogs,
  isFreelancerExcluded,
  includedCount,
  freelancerTotal,
  excludedWorklogIds,
  onExcludeFreelancer,
  onExcludeWorklog,
  formatCurrency,
}: FreelancerSectionProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div className="mb-4 last:mb-0">
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className={`overflow-hidden rounded-xl border transition-all duration-200 ${isOpen ? 'border-primary/30 bg-secondary/10 shadow-md' : 'border-border bg-card'}`}>
        <div className={`flex items-center gap-3 px-4 py-4 transition-colors ${isOpen ? 'bg-secondary/30' : 'hover:bg-secondary/10'}`}>
          <Checkbox
            checked={!isFreelancerExcluded}
            onCheckedChange={(checked) =>
              onExcludeFreelancer(freelancer.id, !checked)
            }
            aria-label={`Include ${freelancer.name}`}
          />
          <div className="flex flex-1 items-center justify-between cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
            <div className="flex flex-col items-start gap-0.5">
              <span className={`font-medium ${isFreelancerExcluded ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                {freelancer.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatCurrency(freelancer.hourlyRate)}/hr
              </span>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-xs font-medium text-muted-foreground bg-secondary/50 px-2 py-0.5 rounded-full">
                {includedCount} of {worklogs.length} worklogs
              </span>
              <span className={`font-mono font-medium ${isFreelancerExcluded ? 'text-muted-foreground' : 'text-primary'}`}>
                {formatCurrency(freelancerTotal)}
              </span>
              <Button variant="ghost" size="icon" className="h-8 w-8 pointer-events-none">
                <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
        <CollapsibleContent>
          <div className="px-4 pb-4">
            <div className="rounded-lg border border-border/50 bg-background/50 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/50 hover:bg-transparent bg-muted/30">
                    <TableHead className="w-12"></TableHead>
                    <TableHead className="text-[10px] uppercase tracking-wider font-bold">Task Description</TableHead>
                    <TableHead className="text-right text-[10px] uppercase tracking-wider font-bold">Hours</TableHead>
                    <TableHead className="text-right text-[10px] uppercase tracking-wider font-bold">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {worklogs.map(worklog => {
                    const isExcluded = excludedWorklogIds.has(worklog.id) || isFreelancerExcluded
                    return (
                      <TableRow key={worklog.id} className="border-border/20 hover:bg-secondary/20 transition-colors">
                        <TableCell className="py-2.5">
                          <Checkbox
                            checked={!excludedWorklogIds.has(worklog.id) && !isFreelancerExcluded}
                            onCheckedChange={(checked) =>
                              onExcludeWorklog(worklog.id, !checked)
                            }
                            disabled={isFreelancerExcluded}
                            aria-label={`Include ${worklog.taskName}`}
                          />
                        </TableCell>
                        <TableCell className="py-2.5">
                          <span className={`text-xs ${isExcluded ? 'text-muted-foreground line-through opacity-50' : 'text-foreground'}`}>
                            {worklog.taskName}
                          </span>
                        </TableCell>
                        <TableCell className={`text-right py-2.5 font-mono text-xs ${isExcluded ? 'text-muted-foreground opacity-50' : ''}`}>
                          {worklog.totalHours}h
                        </TableCell>
                        <TableCell className={`text-right py-2.5 font-mono font-medium text-xs ${isExcluded ? 'text-muted-foreground opacity-50' : 'text-primary'}`}>
                          {formatCurrency(worklog.totalEarnings)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
