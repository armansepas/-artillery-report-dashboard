"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Users, Globe, CheckCircle, Clock, TrendingUp, ArrowUp, ArrowDown, Minus } from "lucide-react"

interface OverviewDashboardProps {
  data: any
  compareData?: any
  isComparing?: boolean
}

export default function OverviewDashboard({ data, compareData, isComparing }: OverviewDashboardProps) {
  const { aggregate } = data
  const counters = aggregate.counters || {}
  const rates = aggregate.rates || {}
  const summaries = aggregate.summaries || {}

  const compareAggregate = compareData?.aggregate || {}
  const compareCounters = compareAggregate.counters || {}
  const compareRates = compareAggregate.rates || {}
  const compareSummaries = compareAggregate.summaries || {}

  const totalUsers = counters["vusers.created"] || 0
  const completedUsers = counters["vusers.completed"] || 0
  const failedUsers = counters["vusers.failed"] || 0
  const totalRequests = counters["http.requests"] || 0
  const successfulResponses = counters["http.codes.200"] || 0
  const requestRate = rates["http.request_rate"] || 0

  const compareTotalUsers = compareCounters["vusers.created"] || 0
  const compareCompletedUsers = compareCounters["vusers.completed"] || 0
  const compareFailedUsers = compareCounters["vusers.failed"] || 0
  const compareTotalRequests = compareCounters["http.requests"] || 0
  const compareSuccessfulResponses = compareCounters["http.codes.200"] || 0
  const compareRequestRate = compareRates["http.request_rate"] || 0

  const successRate = totalRequests > 0 ? (successfulResponses / totalRequests) * 100 : 0
  const completionRate = totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0

  const compareSuccessRate = compareTotalRequests > 0 ? (compareSuccessfulResponses / compareTotalRequests) * 100 : 0
  const compareCompletionRate = compareTotalUsers > 0 ? (compareCompletedUsers / compareTotalUsers) * 100 : 0

  const responseTime = summaries["http.response_time"] || {}
  const compareResponseTime = compareSummaries["http.response_time"] || {}

  const getStatusColor = (rate: number) => {
    if (rate >= 95) return "bg-green-500"
    if (rate >= 80) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getStatusBadge = (rate: number) => {
    if (rate >= 95) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>
    if (rate >= 80) return <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>
    if (rate >= 60) return <Badge className="bg-orange-100 text-orange-800">Fair</Badge>
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>
  }

  const renderComparison = (current: number, compare: number, isPercentage = false, reverse = false) => {
    if (!isComparing) return null

    const diff = current - compare
    const percentDiff = compare !== 0 ? (diff / compare) * 100 : 0
    const isImprovement = reverse ? diff < 0 : diff > 0

    if (Math.abs(percentDiff) < 0.1) {
      return (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Minus className="h-3 w-3" />
          <span>No change</span>
        </div>
      )
    }

    return (
      <div className={`flex items-center gap-1 text-xs ${isImprovement ? "text-green-600" : "text-red-600"}`}>
        {isImprovement ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
        <span>{Math.abs(percentDiff).toFixed(1)}%</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {isComparing && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-900">Comparison Mode Active</h3>
              <p className="text-sm text-blue-700">
                Report #1 vs Report #2 - Full data displayed side-by-side with trend indicators
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Virtual Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isComparing ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-blue-600">{totalUsers.toLocaleString()}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #1
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {completedUsers.toLocaleString()} completed, {failedUsers.toLocaleString()} failed
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-green-600">{compareTotalUsers.toLocaleString()}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #2
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {compareCompletedUsers.toLocaleString()} completed, {compareFailedUsers.toLocaleString()} failed
                  </p>
                </div>
                <div className="pt-1 border-t">{renderComparison(totalUsers, compareTotalUsers)}</div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {completedUsers.toLocaleString()} completed, {failedUsers.toLocaleString()} failed
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isComparing ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-blue-600">{totalRequests.toLocaleString()}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #1
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{successfulResponses.toLocaleString()} successful</p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-green-600">{compareTotalRequests.toLocaleString()}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #2
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {compareSuccessfulResponses.toLocaleString()} successful
                  </p>
                </div>
                <div className="pt-1 border-t">{renderComparison(totalRequests, compareTotalRequests)}</div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-bold">{totalRequests.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {successfulResponses.toLocaleString()} successful responses
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Request Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isComparing ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-blue-600">{requestRate}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #1
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">requests per second</p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-green-600">{compareRequestRate}</div>
                    <Badge variant="outline" className="text-xs">
                      Report #2
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">requests per second</p>
                </div>
                <div className="pt-1 border-t">{renderComparison(requestRate, compareRequestRate)}</div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-bold">{requestRate}</div>
                <p className="text-xs text-muted-foreground">requests per second</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isComparing ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-blue-600">{Math.round(responseTime.mean || 0)}ms</div>
                    <Badge variant="outline" className="text-xs">
                      Report #1
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">P95: {Math.round(responseTime.p95 || 0)}ms</p>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-green-600">
                      {Math.round(compareResponseTime.mean || 0)}ms
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Report #2
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">P95: {Math.round(compareResponseTime.p95 || 0)}ms</p>
                </div>
                <div className="pt-1 border-t">
                  {renderComparison(responseTime.mean || 0, compareResponseTime.mean || 0, false, true)}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-2xl font-bold">{Math.round(responseTime.mean || 0)}ms</div>
                <p className="text-xs text-muted-foreground">P95: {Math.round(responseTime.p95 || 0)}ms</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Success Rate
            </CardTitle>
            <CardDescription>Percentage of successful HTTP responses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isComparing ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-bold text-blue-600">{successRate.toFixed(1)}%</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Report #1
                      </Badge>
                      {getStatusBadge(successRate)}
                    </div>
                  </div>
                  <Progress value={successRate} className="h-2" />
                  <div className="text-sm text-muted-foreground mt-1">
                    {successfulResponses.toLocaleString()} of {totalRequests.toLocaleString()} requests succeeded
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-bold text-green-600">{compareSuccessRate.toFixed(1)}%</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Report #2
                      </Badge>
                      {getStatusBadge(compareSuccessRate)}
                    </div>
                  </div>
                  <Progress value={compareSuccessRate} className="h-2" />
                  <div className="text-sm text-muted-foreground mt-1">
                    {compareSuccessfulResponses.toLocaleString()} of {compareTotalRequests.toLocaleString()} requests
                    succeeded
                  </div>
                </div>
                <div className="pt-2 border-t">{renderComparison(successRate, compareSuccessRate, true)}</div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{successRate.toFixed(1)}%</span>
                  <div className="flex items-center gap-2">{getStatusBadge(successRate)}</div>
                </div>
                <Progress value={successRate} className="h-2" />
                <div className="text-sm text-muted-foreground">
                  {successfulResponses.toLocaleString()} of {totalRequests.toLocaleString()} requests succeeded
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              User Completion Rate
            </CardTitle>
            <CardDescription>Percentage of virtual users that completed successfully</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isComparing ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-bold text-blue-600">{completionRate.toFixed(1)}%</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Report #1
                      </Badge>
                      {getStatusBadge(completionRate)}
                    </div>
                  </div>
                  <Progress value={completionRate} className="h-2" />
                  <div className="text-sm text-muted-foreground mt-1">
                    {completedUsers.toLocaleString()} of {totalUsers.toLocaleString()} users completed
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl font-bold text-green-600">{compareCompletionRate.toFixed(1)}%</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        Report #2
                      </Badge>
                      {getStatusBadge(compareCompletionRate)}
                    </div>
                  </div>
                  <Progress value={compareCompletionRate} className="h-2" />
                  <div className="text-sm text-muted-foreground mt-1">
                    {compareCompletedUsers.toLocaleString()} of {compareTotalUsers.toLocaleString()} users completed
                  </div>
                </div>
                <div className="pt-2 border-t">{renderComparison(completionRate, compareCompletionRate, true)}</div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">{completionRate.toFixed(1)}%</span>
                  <div className="flex items-center gap-2">{getStatusBadge(completionRate)}</div>
                </div>
                <Progress value={completionRate} className="h-2" />
                <div className="text-sm text-muted-foreground">
                  {completedUsers.toLocaleString()} of {totalUsers.toLocaleString()} users completed
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Response Time Distribution</CardTitle>
          <CardDescription>Key percentiles for HTTP response times</CardDescription>
        </CardHeader>
        <CardContent>
          {isComparing ? (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="text-xs">
                    Report #1
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-green-600">{Math.round(responseTime.min || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">Min</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold">{Math.round(responseTime.p50 || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">P50</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold">{Math.round(responseTime.p90 || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">P90</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-orange-600">{Math.round(responseTime.p95 || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">P95</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-red-600">{Math.round(responseTime.max || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">Max</div>
                  </div>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="text-xs">
                    Report #2
                  </Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-green-600">{Math.round(compareResponseTime.min || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">Min</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold">{Math.round(compareResponseTime.p50 || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">P50</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold">{Math.round(compareResponseTime.p90 || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">P90</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-orange-600">
                      {Math.round(compareResponseTime.p95 || 0)}ms
                    </div>
                    <div className="text-sm text-muted-foreground">P95</div>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-xl font-bold text-red-600">{Math.round(compareResponseTime.max || 0)}ms</div>
                    <div className="text-sm text-muted-foreground">Max</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-green-600">{Math.round(responseTime.min || 0)}ms</div>
                <div className="text-sm text-muted-foreground">Min</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{Math.round(responseTime.p50 || 0)}ms</div>
                <div className="text-sm text-muted-foreground">P50</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold">{Math.round(responseTime.p90 || 0)}ms</div>
                <div className="text-sm text-muted-foreground">P90</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-orange-600">{Math.round(responseTime.p95 || 0)}ms</div>
                <div className="text-sm text-muted-foreground">P95</div>
              </div>
              <div className="text-center space-y-2">
                <div className="text-2xl font-bold text-red-600">{Math.round(responseTime.max || 0)}ms</div>
                <div className="text-sm text-muted-foreground">Max</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
