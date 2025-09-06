"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts"

interface ResponseTimeChartsProps {
  data: any
  compareData?: any
  isComparing?: boolean
}

export default function ResponseTimeCharts({ data, compareData, isComparing }: ResponseTimeChartsProps) {
  const { aggregate, intermediate } = data
  const responseTime = aggregate.summaries?.["http.response_time"] || {}

  const compareAggregate = compareData?.aggregate || {}
  const compareIntermediate = compareData?.intermediate || []
  const compareResponseTime = compareAggregate.summaries?.["http.response_time"] || {}

  const percentileData = [
    {
      percentile: "Min",
      value: Math.round(responseTime.min || 0),
      compareValue: Math.round(compareResponseTime.min || 0),
      label: "Min",
    },
    {
      percentile: "P50",
      value: Math.round(responseTime.p50 || 0),
      compareValue: Math.round(compareResponseTime.p50 || 0),
      label: "P50",
    },
    {
      percentile: "P75",
      value: Math.round(responseTime.p75 || 0),
      compareValue: Math.round(compareResponseTime.p75 || 0),
      label: "P75",
    },
    {
      percentile: "P90",
      value: Math.round(responseTime.p90 || 0),
      compareValue: Math.round(compareResponseTime.p90 || 0),
      label: "P90",
    },
    {
      percentile: "P95",
      value: Math.round(responseTime.p95 || 0),
      compareValue: Math.round(compareResponseTime.p95 || 0),
      label: "P95",
    },
    {
      percentile: "P99",
      value: Math.round(responseTime.p99 || 0),
      compareValue: Math.round(compareResponseTime.p99 || 0),
      label: "P99",
    },
    {
      percentile: "Max",
      value: Math.round(responseTime.max || 0),
      compareValue: Math.round(compareResponseTime.max || 0),
      label: "Max",
    },
  ]

  const timeSeriesData =
    intermediate?.map((period: any, index: number) => {
      const comparePeriod = compareIntermediate[index] || {}
      return {
        period: `T${index + 1}`,
        label: `T${index + 1}`,
        mean: Math.round(period.summaries?.["http.response_time"]?.mean || 0),
        p50: Math.round(period.summaries?.["http.response_time"]?.p50 || 0),
        p95: Math.round(period.summaries?.["http.response_time"]?.p95 || 0),
        compareMean: Math.round(comparePeriod.summaries?.["http.response_time"]?.mean || 0),
        compareP50: Math.round(comparePeriod.summaries?.["http.response_time"]?.p50 || 0),
        compareP95: Math.round(comparePeriod.summaries?.["http.response_time"]?.p95 || 0),
      }
    }) || []

  return (
    <div className="space-y-6">
      {isComparing && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-900">Response Time Comparison</h3>
              <p className="text-sm text-blue-700">
                Report #1 (primary bars/lines) vs Report #2 (secondary bars/lines)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Response Time Percentiles</CardTitle>
          <CardDescription>Distribution of response times across different percentiles</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              value: {
                label: "Report #1 (ms)",
                color: "hsl(var(--chart-1))",
              },
              compareValue: {
                label: "Report #2 (ms)",
                color: "hsl(var(--chart-2))",
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={percentileData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="percentile" />
                <YAxis />
                <ChartTooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-background border rounded-lg shadow-lg p-2">
                          <p className="font-medium">{label}</p>
                          <p className="text-sm text-muted-foreground">Report #1: {payload[0].value}ms</p>
                          {isComparing && payload[1] && (
                            <p className="text-sm text-blue-600">Report #2: {payload[1].value}ms</p>
                          )}
                        </div>
                      )
                    }
                    return null
                  }}
                />
                <Bar dataKey="value" fill="var(--color-value)" />
                {isComparing && <Bar dataKey="compareValue" fill="var(--color-compareValue)" opacity={0.7} />}
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {timeSeriesData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Response Time Over Time</CardTitle>
            <CardDescription>How response times changed throughout the test duration</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                mean: {
                  label: "Mean #1",
                  color: "hsl(var(--chart-1))",
                },
                p50: {
                  label: "P50 #1",
                  color: "hsl(var(--chart-2))",
                },
                p95: {
                  label: "P95 #1",
                  color: "hsl(var(--chart-3))",
                },
                compareMean: {
                  label: "Mean #2",
                  color: "hsl(var(--chart-4))",
                },
                compareP50: {
                  label: "P50 #2",
                  color: "hsl(var(--chart-5))",
                },
                compareP95: {
                  label: "P95 #2",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-80"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-background border rounded-lg shadow-lg p-2">
                            <p className="font-medium">{label}</p>
                            {payload.map((entry, index) => (
                              <p key={index} className="text-sm" style={{ color: entry.color }}>
                                {entry.name}: {entry.value}ms
                              </p>
                            ))}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Line type="monotone" dataKey="mean" stroke="var(--color-mean)" strokeWidth={2} />
                  <Line type="monotone" dataKey="p50" stroke="var(--color-p50)" strokeWidth={2} />
                  <Line type="monotone" dataKey="p95" stroke="var(--color-p95)" strokeWidth={2} />
                  {isComparing && (
                    <>
                      <Line
                        type="monotone"
                        dataKey="compareMean"
                        stroke="var(--color-compareMean)"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                      <Line
                        type="monotone"
                        dataKey="compareP50"
                        stroke="var(--color-compareP50)"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                      <Line
                        type="monotone"
                        dataKey="compareP95"
                        stroke="var(--color-compareP95)"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Response Time Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Count:</span>
              <span className="font-medium">{(responseTime.count || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mean:</span>
              <span className="font-medium">{Math.round(responseTime.mean || 0)}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Median:</span>
              <span className="font-medium">{Math.round(responseTime.median || 0)}ms</span>
            </div>
            {isComparing && (
              <>
                <hr className="my-2" />
                <div className="text-sm text-blue-700 font-medium">Report #2:</div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Count:</span>
                  <span className="text-blue-600">{(compareResponseTime.count || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Mean:</span>
                  <span className="text-blue-600">{Math.round(compareResponseTime.mean || 0)}ms</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Median:</span>
                  <span className="text-blue-600">{Math.round(compareResponseTime.median || 0)}ms</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Performance Thresholds</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">P90:</span>
              <span className={`font-medium ${(responseTime.p90 || 0) > 1000 ? "text-red-600" : "text-green-600"}`}>
                {Math.round(responseTime.p90 || 0)}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">P95:</span>
              <span className={`font-medium ${(responseTime.p95 || 0) > 2000 ? "text-red-600" : "text-orange-600"}`}>
                {Math.round(responseTime.p95 || 0)}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">P99:</span>
              <span className={`font-medium ${(responseTime.p99 || 0) > 5000 ? "text-red-600" : "text-yellow-600"}`}>
                {Math.round(responseTime.p99 || 0)}ms
              </span>
            </div>
            {isComparing && (
              <>
                <hr className="my-2" />
                <div className="text-sm text-blue-700 font-medium">Report #2:</div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">P90:</span>
                  <span className={`text-blue-600 ${(compareResponseTime.p90 || 0) > 1000 ? "font-bold" : ""}`}>
                    {Math.round(compareResponseTime.p90 || 0)}ms
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">P95:</span>
                  <span className={`text-blue-600 ${(compareResponseTime.p95 || 0) > 2000 ? "font-bold" : ""}`}>
                    {Math.round(compareResponseTime.p95 || 0)}ms
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">P99:</span>
                  <span className={`text-blue-600 ${(compareResponseTime.p99 || 0) > 5000 ? "font-bold" : ""}`}>
                    {Math.round(compareResponseTime.p99 || 0)}ms
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Range Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Min:</span>
              <span className="font-medium text-green-600">{Math.round(responseTime.min || 0)}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Max:</span>
              <span className="font-medium text-red-600">{Math.round(responseTime.max || 0)}ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Range:</span>
              <span className="font-medium">{Math.round((responseTime.max || 0) - (responseTime.min || 0))}ms</span>
            </div>
            {isComparing && (
              <>
                <hr className="my-2" />
                <div className="text-sm text-blue-700 font-medium">Report #2:</div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Min:</span>
                  <span className="text-blue-600">{Math.round(compareResponseTime.min || 0)}ms</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Max:</span>
                  <span className="text-blue-600">{Math.round(compareResponseTime.max || 0)}ms</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Range:</span>
                  <span className="text-blue-600">
                    {Math.round((compareResponseTime.max || 0) - (compareResponseTime.min || 0))}ms
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
