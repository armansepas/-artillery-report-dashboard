"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, AreaChart, Area } from "recharts"

interface TimeSeriesChartsProps {
  data: any
  compareData?: any
  isComparing?: boolean
}

export default function TimeSeriesCharts({ data, compareData, isComparing }: TimeSeriesChartsProps) {
  const { intermediate } = data
  const compareIntermediate = compareData?.intermediate || []

  if (!intermediate || intermediate.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No time series data available</p>
        </CardContent>
      </Card>
    )
  }

  const timeSeriesData = intermediate.map((period: any, index: number) => {
    const counters = period.counters || {}
    const summaries = period.summaries || {}
    const rates = period.rates || {}

    const comparePeriod = compareIntermediate[index] || {}
    const compareCounters = comparePeriod.counters || {}
    const compareSummaries = comparePeriod.summaries || {}
    const compareRates = comparePeriod.rates || {}

    return {
      period: `T${index + 1}`,
      label: `T${index + 1}`,
      timestamp: new Date(Number.parseInt(period.period)).toLocaleTimeString(),
      vusersCreated: counters["vusers.created"] || 0,
      vusersCompleted: counters["vusers.completed"] || 0,
      vusersActive:
        (counters["vusers.created"] || 0) - (counters["vusers.completed"] || 0) - (counters["vusers.failed"] || 0),
      httpRequests: counters["http.requests"] || 0,
      httpResponses: counters["http.responses"] || 0,
      successfulResponses: counters["http.codes.200"] || 0,
      requestRate: rates["http.request_rate"] || 0,
      responseTime: Math.round(summaries["http.response_time"]?.mean || 0),
      p95ResponseTime: Math.round(summaries["http.response_time"]?.p95 || 0),
      errors: counters["errors.ETIMEDOUT"] || 0,
      // Compare data
      compareVusersCreated: compareCounters["vusers.created"] || 0,
      compareVusersCompleted: compareCounters["vusers.completed"] || 0,
      compareVusersActive:
        (compareCounters["vusers.created"] || 0) -
        (compareCounters["vusers.completed"] || 0) -
        (compareCounters["vusers.failed"] || 0),
      compareHttpRequests: compareCounters["http.requests"] || 0,
      compareHttpResponses: compareCounters["http.responses"] || 0,
      compareSuccessfulResponses: compareCounters["http.codes.200"] || 0,
      compareRequestRate: compareRates["http.request_rate"] || 0,
      compareResponseTime: Math.round(compareSummaries["http.response_time"]?.mean || 0),
      compareP95ResponseTime: Math.round(compareSummaries["http.response_time"]?.p95 || 0),
      compareErrors: compareCounters["errors.ETIMEDOUT"] || 0,
    }
  })

  return (
    <div className="space-y-6">
      {isComparing && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-blue-900">Time Series Comparison</h3>
              <p className="text-sm text-blue-700">
                Report #1 (solid lines/areas) vs Report #2 (dashed lines/semi-transparent areas)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Virtual Users Over Time</CardTitle>
          <CardDescription>Number of virtual users created, active, and completed throughout the test</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              vusersCreated: {
                label: "Created #1",
                color: "hsl(var(--chart-1))",
              },
              vusersCompleted: {
                label: "Completed #1",
                color: "hsl(var(--chart-2))",
              },
              vusersActive: {
                label: "Active #1",
                color: "hsl(var(--chart-3))",
              },
              compareVusersCreated: {
                label: "Created #2",
                color: "hsl(var(--chart-4))",
              },
              compareVusersCompleted: {
                label: "Completed #2",
                color: "hsl(var(--chart-5))",
              },
              compareVusersActive: {
                label: "Active #2",
                color: "hsl(var(--chart-1))",
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="vusersCreated"
                  stackId="1"
                  stroke="var(--color-vusersCreated)"
                  fill="var(--color-vusersCreated)"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="vusersCompleted"
                  stackId="2"
                  stroke="var(--color-vusersCompleted)"
                  fill="var(--color-vusersCompleted)"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="vusersActive"
                  stackId="3"
                  stroke="var(--color-vusersActive)"
                  fill="var(--color-vusersActive)"
                  fillOpacity={0.6}
                />
                {isComparing && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="compareVusersCreated"
                      stackId="4"
                      stroke="var(--color-compareVusersCreated)"
                      fill="var(--color-compareVusersCreated)"
                      fillOpacity={0.3}
                      strokeDasharray="5 5"
                    />
                    <Area
                      type="monotone"
                      dataKey="compareVusersCompleted"
                      stackId="5"
                      stroke="var(--color-compareVusersCompleted)"
                      fill="var(--color-compareVusersCompleted)"
                      fillOpacity={0.3}
                      strokeDasharray="5 5"
                    />
                    <Area
                      type="monotone"
                      dataKey="compareVusersActive"
                      stackId="6"
                      stroke="var(--color-compareVusersActive)"
                      fill="var(--color-compareVusersActive)"
                      fillOpacity={0.3}
                      strokeDasharray="5 5"
                    />
                  </>
                )}
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Request Rate and Response Time</CardTitle>
          <CardDescription>Request throughput and response time correlation over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              requestRate: {
                label: "Request Rate #1 (req/s)",
                color: "hsl(var(--chart-1))",
              },
              responseTime: {
                label: "Response Time #1 (ms)",
                color: "hsl(var(--chart-2))",
              },
              compareRequestRate: {
                label: "Request Rate #2 (req/s)",
                color: "hsl(var(--chart-3))",
              },
              compareResponseTime: {
                label: "Response Time #2 (ms)",
                color: "hsl(var(--chart-4))",
              },
            }}
            className="h-80"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="requestRate"
                  stroke="var(--color-requestRate)"
                  strokeWidth={2}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="responseTime"
                  stroke="var(--color-responseTime)"
                  strokeWidth={2}
                />
                {isComparing && (
                  <>
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="compareRequestRate"
                      stroke="var(--color-compareRequestRate)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="compareResponseTime"
                      stroke="var(--color-compareResponseTime)"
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>HTTP Requests vs Responses</CardTitle>
            <CardDescription>Comparison of requests sent vs responses received</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                httpRequests: {
                  label: "Requests #1",
                  color: "hsl(var(--chart-1))",
                },
                httpResponses: {
                  label: "Responses #1",
                  color: "hsl(var(--chart-2))",
                },
                compareHttpRequests: {
                  label: "Requests #2",
                  color: "hsl(var(--chart-3))",
                },
                compareHttpResponses: {
                  label: "Responses #2",
                  color: "hsl(var(--chart-4))",
                },
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="httpRequests" stroke="var(--color-httpRequests)" strokeWidth={2} />
                  <Line type="monotone" dataKey="httpResponses" stroke="var(--color-httpResponses)" strokeWidth={2} />
                  {isComparing && (
                    <>
                      <Line
                        type="monotone"
                        dataKey="compareHttpRequests"
                        stroke="var(--color-compareHttpRequests)"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                      />
                      <Line
                        type="monotone"
                        dataKey="compareHttpResponses"
                        stroke="var(--color-compareHttpResponses)"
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

        <Card>
          <CardHeader>
            <CardTitle>Error Count Over Time</CardTitle>
            <CardDescription>Number of errors encountered in each time period</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                errors: {
                  label: "Errors #1",
                  color: "hsl(var(--destructive))",
                },
                compareErrors: {
                  label: "Errors #2",
                  color: "hsl(var(--chart-5))",
                },
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="errors"
                    stroke="var(--color-errors)"
                    fill="var(--color-errors)"
                    fillOpacity={0.6}
                  />
                  {isComparing && (
                    <Area
                      type="monotone"
                      dataKey="compareErrors"
                      stroke="var(--color-compareErrors)"
                      fill="var(--color-compareErrors)"
                      fillOpacity={0.3}
                      strokeDasharray="5 5"
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
