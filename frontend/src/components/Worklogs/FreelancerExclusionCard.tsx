import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatCurrency } from "@/utils"

type FreelancerOption = {
  id: string
  name: string
  worklogCount: number
  totalEarnings: number
}

type FreelancerExclusionCardProps = {
  freelancers: FreelancerOption[]
  excludedFreelancerIds: string[]
  onToggleFreelancer: (freelancerId: string) => void
}

export default function FreelancerExclusionCard({
  freelancers,
  excludedFreelancerIds,
  onToggleFreelancer,
}: FreelancerExclusionCardProps) {
  const [search, setSearch] = useState("")

  const onSearchChange = (value: string) => {
    setSearch(value)
  }

  const filteredFreelancers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return freelancers
    return freelancers.filter((f) => f.name.toLowerCase().includes(q))
  }, [freelancers, search])

  const excludedCount = excludedFreelancerIds.length

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              Exclude freelancers
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Excluding a freelancer removes all of their worklogs from the
              current payment batch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={excludedCount > 0 ? "destructive" : "secondary"}>
              {excludedCount > 0
                ? `${excludedCount} excluded`
                : "No exclusions"}
            </Badge>
            <Badge variant="outline">{freelancers.length} freelancers</Badge>
          </div>
        </div>

        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search freelancers..."
          className="max-w-sm"
        />
      </CardHeader>

      <CardContent>
        {filteredFreelancers.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            No freelancers found for this date range.
          </div>
        ) : (
          <ScrollArea className="max-h-[320px] pr-3">
            <div className="space-y-2 gap-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {filteredFreelancers.map((freelancer) => {
                const excluded = excludedFreelancerIds.includes(freelancer.id)

                return (
                  <div key={freelancer.id}>
                    <div
                      className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                        excluded
                          ? "border-destructive/30 bg-destructive/5"
                          : "hover:bg-muted/40"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <Checkbox
                          checked={excluded}
                          onCheckedChange={() =>
                            onToggleFreelancer(freelancer.id)
                          }
                          aria-label={`Exclude freelancer ${freelancer.name}`}
                          className="mt-0.5"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate font-medium">
                              {freelancer.name}
                            </span>

                            {excluded ? (
                              <Badge variant="destructive" className="gap-1">
                                Excluded
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="gap-1">
                                Included
                              </Badge>
                            )}
                          </div>

                          <div className="mt-1 text-sm text-muted-foreground">
                            {freelancer.worklogCount} worklog
                            {freelancer.worklogCount === 1 ? "" : "s"} ·{" "}
                            {formatCurrency(freelancer.totalEarnings)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
