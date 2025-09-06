"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, XCircle, ArrowUp, ArrowDown, Minus } from "lucide-react"

interface ErrorAnalysisProps {
  data: any
  compareData?: any
  isComparing?: boolean
}

export default function ErrorAnalysis({ data, compareData, isComparing }: ErrorAnalysisProps) {
  if (!data || !data.aggregate) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">No data available for error analysis.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { aggregate, intermediate } = data
  const counters = aggregate.counters || {}

  const compareAggregate = compareData?.aggregate || {}
  const compareCounters = compareAggregate.counters || {}
  const compareIntermediate = compareData?.intermediate || []

  // Extract error information
  const totalRequests = counters["http.requests"] || 0
  const successfulResponses = counters["http.codes.200"] || 0
  const timeoutErrors = counters["errors.ETIMEDOUT"] || 0
  const failedUsers = counters["vusers.failed"] || 0
  const completedUsers = counters["vusers.completed"] || 0

  const compareTotalRequests = compareCounters["http.requests"] || 0
  const compareSuccessfulResponses = compareCounters["http.codes.200"] || 0
  const compareTimeoutErrors = compareCounters["errors.ETIMEDOUT"] || 0
  const compareFailedUsers = compareCounters["vusers.failed"] || 0
  const compareCompletedUsers = compareCounters["vusers.completed"] || 0

  // Calculate error rates
  const errorRate = totalRequests > 0 ? ((totalRequests - successfulResponses) / totalRequests) * 100 : 0
  const timeoutRate = totalRequests > 0 ? (timeoutErrors / totalRequests) * 100 : 0

  const compareErrorRate =
    compareTotalRequests > 0 ? ((compareTotalRequests - compareSuccessfulResponses) / compareTotalRequests) * 100 : 0
  const compareTimeoutRate = compareTotalRequests > 0 ? (compareTimeoutErrors / compareTotalRequests) * 100 : 0

  const renderComparison = (current: number, compare: number, reverse = false) => {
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

  // Prepare data for pie chart
  const statusData = [
    { name: "Success", value: successfulResponses, color: "#22c55e" },
    { name: "Timeout", value: timeoutErrors, color: "#ef4444" },
    {
      name: "Other Errors",
      value: Math.max(0, totalRequests - successfulResponses - timeoutErrors),
      color: "#f97316",
    },
  ].filter((item) => item.value > 0)

  const compareStatusData = [
    { name: "Success", value: compareSuccessfulResponses, color: "#22c55e" },
    { name: "Timeout", value: compareTimeoutErrors, color: "#ef4444" },
    {
      name: "Other Errors",
      value: Math.max(0, compareTotalRequests - compareSuccessfulResponses - compareTimeoutErrors),
      color: "#f97316",
    },
  ].filter((item) => item.value > 0)

  const errorTimeSeriesData =
    Array.isArray(intermediate) && intermediate.length > 0
      ? intermediate.map((period: any, index: number) => {
          const periodRequests = period.counters?.["http.requests"] || 0
          const periodSuccess = period.counters?.["http.codes.200"] || 0
          const periodTimeouts = period.counters?.["errors.ETIMEDOUT"] || 0

          const comparePeriod = compareIntermediate[index] || {}
          const comparePeriodRequests = comparePeriod.counters?.["http.requests"] || 0
          const comparePeriodSuccess = comparePeriod.counters?.["http.codes.200"] || 0
          const comparePeriodTimeouts = comparePeriod.counters?.["errors.ETIMEDOUT"] || 0

          return {
            period: `T${index + 1}`,
            requests: periodRequests,
            success: periodSuccess,
            errors: periodRequests - periodSuccess,
            timeouts: periodTimeouts,
            errorRate: periodRequests > 0 ? ((periodRequests - periodSuccess) / periodRequests) * 100 : 0,
            compareErrorRate:
              comparePeriodRequests > 0
                ? ((comparePeriodRequests - comparePeriodSuccess) / comparePeriodRequests) * 100
                : 0,
          }
        })
      : []

  // Extract different error types
  const errorTypes = Object.entries(counters)
    .filter(([key]) => key.startsWith("errors."))
    .map(([key, value]) => ({
      type: key.replace("errors.", ""),
      count: value as number,
      compareCount: (compareCounters[key] as number) || 0,
    }))

  return (
    <div className="space-y-6">
      {isComparing && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-900">Error Analysis Comparison</h3>
              <p className="text-sm text-blue-700">
                Report #1 vs Report #2 - Green arrows indicate error reduction (improvement)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-red-600">{errorRate.toFixed(1)}%</div>
              {renderComparison(errorRate, compareErrorRate, true)}
            </div>
            <p className="text-xs text-muted-foreground">
              {(totalRequests - successfulResponses).toLocaleString()} failed requests
            </p>
            {isComparing && (
              <p className="text-xs text-blue-600 mt-1">
                Compare: {compareErrorRate.toFixed(1)}% (
                {(compareTotalRequests - compareSuccessfulResponses).toLocaleString()} failed)
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Timeout Rate</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-red-600">{timeoutRate.toFixed(1)}%</div>
              {renderComparison(timeoutRate, compareTimeoutRate, true)}
            </div>
            <p className="text-xs text-muted-foreground">{timeoutErrors.toLocaleString()} timeout errors</p>
            {isComparing && (
              <p className="text-xs text-blue-600 mt-1">
                Compare: {compareTimeoutRate.toFixed(1)}% ({compareTimeoutErrors.toLocaleString()} timeouts)
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Failures</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-red-600">{failedUsers.toLocaleString()}</div>
              {renderComparison(failedUsers, compareFailedUsers, true)}
            </div>
            <p className="text-xs text-muted-foreground">vs {completedUsers.toLocaleString()} completed</p>
            {isComparing && (
              <p className="text-xs text-blue-600 mt-1">
                Compare: {compareFailedUsers.toLocaleString()} failed vs {compareCompletedUsers.toLocaleString()}{" "}
                completed
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {statusData.length > 0 && totalRequests > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Request Status Distribution</CardTitle>
              <CardDescription>Breakdown of successful vs failed requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`grid ${isComparing ? "grid-cols-2 gap-4" : "grid-cols-1"}`}>
                <div>
                  {isComparing && <h4 className="text-sm font-medium mb-2 text-center">Report #1</h4>}
                  <ChartContainer
                    config={{
                      success: { label: "Success", color: "#22c55e" },
                      timeout: { label: "Timeout", color: "#ef4444" },
                      other: { label: "Other Errors", color: "#f97316" },
                    }}
                    className="h-64"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name">
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length > 0) {
                              const data = payload[0]
                              if (data && data.payload) {
                                const name = data.payload.name || data.name || "Unknown"
                                const value = data.payload.value || data.value || 0
                                return (
                                  <div className="bg-background border rounded-lg shadow-lg p-2">
                                    <p className="font-medium">{name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {value.toLocaleString()} (
                                      {totalRequests > 0 ? ((value / totalRequests) * 100).toFixed(1) : "0"}%)
                                    </p>
                                  </div>
                                )
                              }
                            }
                            return null
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </div>

                {isComparing && compareStatusData.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 text-center text-blue-700">Report #2</h4>
                    <ChartContainer
                      config={{
                        success: { label: "Success", color: "#22c55e" },
                        timeout: { label: "Timeout", color: "#ef4444" },
                        other: { label: "Other Errors", color: "#f97316" },
                      }}
                      className="h-64"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={compareStatusData}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            dataKey="value"
                            nameKey="name"
                          >
                            {compareStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} opacity={0.7} />
                            ))}
                          </Pie>
                          <ChartTooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length > 0) {
                                const data = payload[0]
                                if (data && data.payload) {
                                  const name = data.payload.name || data.name || "Unknown"
                                  const value = data.payload.value || data.value || 0
                                  return (
                                    <div className="bg-background border rounded-lg shadow-lg p-2">
                                      <p className="font-medium">{name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {value.toLocaleString()} (
                                        {compareTotalRequests > 0
                                          ? ((value / compareTotalRequests) * 100).toFixed(1)
                                          : "0"}
                                        %)
                                      </p>
                                    </div>
                                  )
                                }
                              }
                              return null
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Request Status Distribution</CardTitle>
              <CardDescription>Breakdown of successful vs failed requests</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">No request data available for visualization.</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Error Types</CardTitle>
            <CardDescription>Different types of errors encountered during the test</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorTypes.length > 0 ? (
              errorTypes.map((error) => (
                <div key={error.type} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="font-medium">{error.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">{error.count.toLocaleString()}</Badge>
                    <span className="text-sm text-muted-foreground">
                      ({totalRequests > 0 ? ((error.count / totalRequests) * 100).toFixed(1) : "0"}%)
                    </span>
                    {isComparing && (
                      <div className="flex items-center gap-1">
                        {renderComparison(error.count, error.compareCount, true)}
                        <span className="text-xs text-blue-600">({error.compareCount.toLocaleString()})</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span>No errors detected</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {errorTimeSeriesData.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Error Rate Over Time</CardTitle>
            <CardDescription>How error rates changed throughout the test duration</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                errorRate: {
                  label: "Error Rate #1 (%)",
                  color: "hsl(var(--chart-1))",
                },
                compareErrorRate: {
                  label: "Error Rate #2 (%)",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-80"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={errorTimeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length > 0 && label) {
                        return (
                          <div className="bg-background border rounded-lg shadow-lg p-2">
                            <p className="font-medium">{label}</p>
                            {payload.map((entry, index) => (
                              <p key={index} className="text-sm" style={{ color: entry.color }}>
                                {entry.name}: {entry.value?.toFixed(1)}%
                              </p>
                            ))}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="errorRate" fill="var(--color-errorRate)" />
                  {isComparing && <Bar dataKey="compareErrorRate" fill="var(--color-compareErrorRate)" opacity={0.7} />}
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Error Rate Over Time</CardTitle>
            <CardDescription>How error rates changed throughout the test duration</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No time series data available for error rate visualization.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
