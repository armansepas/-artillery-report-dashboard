"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, TrendingDown, Minus, Clock, Users, Globe, AlertTriangle } from "lucide-react"

interface PerformanceMetricsProps {
  data: any
}

export default function PerformanceMetrics({ data }: PerformanceMetricsProps) {
  const { aggregate } = data
  const counters = aggregate.counters || {}
  const rates = aggregate.rates || {}
  const summaries = aggregate.summaries || {}

  // Calculate key metrics
  const totalUsers = counters["vusers.created"] || 0
  const completedUsers = counters["vusers.completed"] || 0
  const failedUsers = counters["vusers.failed"] || 0
  const totalRequests = counters["http.requests"] || 0
  const successfulResponses = counters["http.codes.200"] || 0
  const requestRate = rates["http.request_rate"] || 0

  const responseTime = summaries["http.response_time"] || {}
  const sessionLength = summaries["vusers.session_length"] || {}

  // Calculate derived metrics
  const successRate = totalRequests > 0 ? (successfulResponses / totalRequests) * 100 : 0
  const completionRate = totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0
  const throughput = successfulResponses / ((aggregate.lastMetricAt - aggregate.firstMetricAt) / 1000) || 0

  // Performance scoring
  const getPerformanceScore = () => {
    let score = 100

    // Deduct points for high response times
    if (responseTime.p95 > 5000) score -= 30
    else if (responseTime.p95 > 2000) score -= 20
    else if (responseTime.p95 > 1000) score -= 10

    // Deduct points for low success rate
    if (successRate < 50) score -= 40
    else if (successRate < 80) score -= 20
    else if (successRate < 95) score -= 10

    // Deduct points for high error rate
    const errorRate = 100 - successRate
    if (errorRate > 20) score -= 20
    else if (errorRate > 10) score -= 10
    else if (errorRate > 5) score -= 5

    return Math.max(0, score)
  }

  const performanceScore = getPerformanceScore()

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadge = (score: number) => {
    if (score >= 80) return <Badge className="bg-green-100 text-green-800">Excellent</Badge>
    if (score >= 60) return <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>
    if (score >= 40) return <Badge className="bg-orange-100 text-orange-800">Fair</Badge>
    return <Badge className="bg-red-100 text-red-800">Poor</Badge>
  }

  const getTrendIcon = (value: number, threshold: number) => {
    if (value > threshold) return <TrendingUp className="h-4 w-4 text-red-500" />
    if (value < threshold * 0.8) return <TrendingDown className="h-4 w-4 text-green-500" />
    return <Minus className="h-4 w-4 text-yellow-500" />
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Performance Score
            {getScoreBadge(performanceScore)}
          </CardTitle>
          <CardDescription>
            Overall performance assessment based on response times, success rates, and error rates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className={`text-4xl font-bold ${getScoreColor(performanceScore)}`}>{performanceScore}/100</span>
          </div>
          <Progress value={performanceScore} className="h-3" />
          <div className="text-sm text-muted-foreground">
            Score based on response time thresholds, success rates, and error patterns
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Throughput</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{throughput.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">successful req/sec</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Session</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(sessionLength.mean || 0)}ms</div>
            <p className="text-xs text-muted-foreground">session duration</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Concurrency</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(totalUsers / ((aggregate.lastMetricAt - aggregate.firstMetricAt) / 1000))}
            </div>
            <p className="text-xs text-muted-foreground">users/sec</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Budget</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(100 - successRate).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">error rate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Response Time Analysis</CardTitle>
            <CardDescription>Detailed breakdown of response time metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Mean Response Time</span>
                <div className="flex items-center gap-2">
                  {getTrendIcon(responseTime.mean || 0, 1000)}
                  <span className="font-mono">{Math.round(responseTime.mean || 0)}ms</span>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">95th Percentile</span>
                <div className="flex items-center gap-2">
                  {getTrendIcon(responseTime.p95 || 0, 2000)}
                  <span className="font-mono">{Math.round(responseTime.p95 || 0)}ms</span>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">99th Percentile</span>
                <div className="flex items-center gap-2">
                  {getTrendIcon(responseTime.p99 || 0, 5000)}
                  <span className="font-mono">{Math.round(responseTime.p99 || 0)}ms</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reliability Metrics</CardTitle>
            <CardDescription>Success rates and completion statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Success Rate</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono ${successRate >= 95 ? "text-green-600" : successRate >= 80 ? "text-yellow-600" : "text-red-600"}`}
                  >
                    {successRate.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Completion Rate</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono ${completionRate >= 95 ? "text-green-600" : completionRate >= 80 ? "text-yellow-600" : "text-red-600"}`}
                  >
                    {completionRate.toFixed(1)}%
                  </span>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Failed Users</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-red-600">{failedUsers.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Recommendations</CardTitle>
          <CardDescription>Suggestions based on your test results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {responseTime.p95 > 2000 && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800">High Response Times</p>
                  <p className="text-xs text-red-600">
                    P95 response time is {Math.round(responseTime.p95)}ms. Consider optimizing server performance or
                    scaling resources.
                  </p>
                </div>
              </div>
            )}

            {successRate < 80 && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800">Low Success Rate</p>
                  <p className="text-xs text-red-600">
                    Only {successRate.toFixed(1)}% of requests succeeded. Check for timeout issues and server capacity.
                  </p>
                </div>
              </div>
            )}

            {counters["errors.ETIMEDOUT"] > totalRequests * 0.1 && (
              <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">High Timeout Rate</p>
                  <p className="text-xs text-yellow-600">
                    Consider increasing timeout values or improving server response times.
                  </p>
                </div>
              </div>
            )}

            {performanceScore >= 80 && (
              <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-800">Good Performance</p>
                  <p className="text-xs text-green-600">
                    Your application is performing well under load. Consider testing with higher concurrency levels.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
