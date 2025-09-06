"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, BarChart3, TrendingUp, AlertTriangle, Clock, GitCompare, CheckCircle } from "lucide-react"
import OverviewDashboard from "@/components/overview-dashboard"
import ResponseTimeCharts from "@/components/response-time-charts"
import ErrorAnalysis from "@/components/error-analysis"
import TimeSeriesCharts from "@/components/time-series-charts"
import PerformanceMetrics from "@/components/performance-metrics"

export default function ArtilleryDiagramTool() {
  const [jsonData, setJsonData] = useState("")
  const [parsedData, setParsedData] = useState<any>(null)
  const [jsonData2, setJsonData2] = useState("")
  const [parsedData2, setParsedData2] = useState<any>(null)
  const [error, setError] = useState("")
  const [error2, setError2] = useState("")
  const [isComparing, setIsComparing] = useState(false)
  const [selectedReport, setSelectedReport] = useState<1 | 2>(1)

  const handleJsonUpload = () => {
    try {
      const parsed = JSON.parse(jsonData)
      if (!parsed.aggregate || !parsed.intermediate) {
        throw new Error("Invalid Artillery report format. Missing aggregate or intermediate data.")
      }
      setParsedData(parsed)
      setError("")
      setIsComparing(false)
    } catch (err) {
      setError("Invalid JSON format or Artillery report structure")
      setParsedData(null)
    }
  }

  const handleJsonUpload2 = () => {
    try {
      const parsed = JSON.parse(jsonData2)
      if (!parsed.aggregate || !parsed.intermediate) {
        throw new Error("Invalid Artillery report format. Missing aggregate or intermediate data.")
      }
      setParsedData2(parsed)
      setError2("")
      setIsComparing(false)
    } catch (err) {
      setError2("Invalid JSON format or Artillery report structure")
      setParsedData2(null)
    }
  }

  const loadSampleData = () => {
    const sampleData = {
      aggregate: {
        counters: {
          "vusers.created_by_name.0": 22500,
          "vusers.created": 22500,
          "http.requests": 22500,
          "http.codes.200": 631,
          "http.responses": 631,
          "http.downloaded_bytes": 0,
          "plugins.metrics-by-endpoint./.codes.200": 299,
          "vusers.failed": 22201,
          "vusers.completed": 299,
          "plugins.metrics-by-endpoint./.errors.ETIMEDOUT": 22201,
          "errors.ETIMEDOUT": 22201,
        },
        rates: {
          "http.request_rate": 222,
        },
        summaries: {
          "http.response_time": {
            min: 2770,
            max: 10000,
            count: 631,
            mean: 7381.8,
            p50: 9416.8,
            median: 9416.8,
            p75: 9999.2,
            p90: 9999.2,
            p95: 9999.2,
            p99: 9999.2,
            p999: 9999.2,
          },
          "http.response_time.2xx": {
            min: 2770,
            max: 10000,
            count: 631,
            mean: 7381.8,
            p50: 9416.8,
            median: 9416.8,
            p75: 9999.2,
            p90: 9999.2,
            p95: 9999.2,
            p99: 9999.2,
            p999: 9999.2,
          },
        },
        firstCounterAt: 1756297966804,
        firstHistogramAt: 1756297969745,
        lastCounterAt: 1756298067108,
        lastHistogramAt: 1756298066501,
        firstMetricAt: 1756297966804,
        lastMetricAt: 1756298067108,
        period: 1756298060000,
      },
      intermediate: [
        {
          period: "1756297960000",
          counters: {
            "vusers.created": 151,
            "http.requests": 151,
            "http.codes.200": 10,
            "vusers.failed": 0,
            "errors.ETIMEDOUT": 141,
          },
          summaries: {
            "http.response_time": {
              mean: 2803,
              p50: 2780,
              p95: 2836.2,
            },
          },
        },
        {
          period: "1756297970000",
          counters: {
            "vusers.created": 500,
            "http.requests": 500,
            "http.codes.200": 289,
            "vusers.failed": 0,
            "errors.ETIMEDOUT": 211,
          },
          summaries: {
            "http.response_time": {
              mean: 4627.2,
              p50: 4492.8,
              p95: 6569.8,
            },
          },
        },
      ],
    }
    setJsonData(JSON.stringify(sampleData, null, 2))
    setParsedData(sampleData)
    setError("")
    setIsComparing(false)
  }

  const loadSampleData2 = () => {
    const sampleData2 = {
      aggregate: {
        counters: {
          "vusers.created_by_name.0": 20000,
          "vusers.created": 20000,
          "http.requests": 20000,
          "http.codes.200": 18500,
          "http.responses": 18500,
          "http.downloaded_bytes": 0,
          "plugins.metrics-by-endpoint./.codes.200": 18500,
          "vusers.failed": 1500,
          "vusers.completed": 18500,
          "plugins.metrics-by-endpoint./.errors.ETIMEDOUT": 1500,
          "errors.ETIMEDOUT": 1500,
        },
        rates: {
          "http.request_rate": 200,
        },
        summaries: {
          "http.response_time": {
            min: 1200,
            max: 5000,
            count: 18500,
            mean: 2800.5,
            p50: 2650.2,
            median: 2650.2,
            p75: 3200.8,
            p90: 4100.5,
            p95: 4500.2,
            p99: 4800.9,
            p999: 4950.1,
          },
          "http.response_time.2xx": {
            min: 1200,
            max: 5000,
            count: 18500,
            mean: 2800.5,
            p50: 2650.2,
            median: 2650.2,
            p75: 3200.8,
            p90: 4100.5,
            p95: 4500.2,
            p99: 4800.9,
            p999: 4950.1,
          },
        },
        firstCounterAt: 1756297966804,
        firstHistogramAt: 1756297969745,
        lastCounterAt: 1756298067108,
        lastHistogramAt: 1756298066501,
        firstMetricAt: 1756297966804,
        lastMetricAt: 1756298067108,
        period: 1756298060000,
      },
      intermediate: [
        {
          period: "1756297960000",
          counters: {
            "vusers.created": 100,
            "http.requests": 100,
            "http.codes.200": 95,
            "vusers.failed": 0,
            "errors.ETIMEDOUT": 5,
          },
          summaries: {
            "http.response_time": {
              mean: 1850,
              p50: 1800,
              p95: 2100.5,
            },
          },
        },
        {
          period: "1756297970000",
          counters: {
            "vusers.created": 400,
            "http.requests": 400,
            "http.codes.200": 380,
            "vusers.failed": 0,
            "errors.ETIMEDOUT": 20,
          },
          summaries: {
            "http.response_time": {
              mean: 2950.8,
              p50: 2800.4,
              p95: 3800.2,
            },
          },
        },
      ],
    }
    setJsonData2(JSON.stringify(sampleData2, null, 2))
    setParsedData2(sampleData2)
    setError2("")
    setIsComparing(false)
  }

  const handleCompareReports = () => {
    setIsComparing(true)
  }

  const canCompare = parsedData && parsedData2

  const getCurrentData = () => {
    if (isComparing) return parsedData
    return selectedReport === 1 ? parsedData : parsedData2
  }

  const getCurrentCompareData = () => {
    return isComparing ? parsedData2 : undefined
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-balance">Artillery Report Analyzer</h1>
          <p className="text-muted-foreground text-lg">
            Upload your Artillery.js JSON reports to generate comprehensive performance visualizations
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Load Artillery Report #1
                {parsedData && <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />}
              </CardTitle>
              <CardDescription>Paste your first Artillery JSON report or load sample data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your Artillery JSON report here..."
                value={jsonData}
                onChange={(e) => setJsonData(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
              <div className="flex gap-2">
                <Button onClick={handleJsonUpload} disabled={!jsonData.trim()}>
                  Parse Report
                </Button>
                <Button variant="outline" onClick={loadSampleData}>
                  Load Sample Data
                </Button>
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {parsedData && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  <strong>Report #1 Loaded:</strong>{" "}
                  {parsedData.aggregate.counters["vusers.created"]?.toLocaleString() || "N/A"} virtual users,{" "}
                  {parsedData.aggregate.counters["http.requests"]?.toLocaleString() || "N/A"} requests
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Load Artillery Report #2
                {parsedData2 && <CheckCircle className="h-4 w-4 text-green-500 ml-auto" />}
              </CardTitle>
              <CardDescription>Paste your second Artillery JSON report for comparison</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Paste your second Artillery JSON report here..."
                value={jsonData2}
                onChange={(e) => setJsonData2(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
              <div className="flex gap-2">
                <Button onClick={handleJsonUpload2} disabled={!jsonData2.trim()}>
                  Parse Report
                </Button>
                <Button variant="outline" onClick={loadSampleData2}>
                  Load Sample Data
                </Button>
              </div>
              {error2 && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error2}</AlertDescription>
                </Alert>
              )}
              {parsedData2 && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  <strong>Report #2 Loaded:</strong>{" "}
                  {parsedData2.aggregate.counters["vusers.created"]?.toLocaleString() || "N/A"} virtual users,{" "}
                  {parsedData2.aggregate.counters["http.requests"]?.toLocaleString() || "N/A"} requests
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {canCompare && (
          <Card className="border-2 border-dashed border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-center justify-center">
                <GitCompare className="h-5 w-5" />
                View Mode Selection
              </CardTitle>
              <CardDescription className="text-center">
                Choose to view individual reports or compare them side-by-side
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant={!isComparing ? "default" : "outline"}
                  onClick={() => setIsComparing(false)}
                  className="min-w-32"
                >
                  Single View
                </Button>
                <Button
                  variant={isComparing ? "default" : "outline"}
                  onClick={handleCompareReports}
                  className="flex items-center gap-2 min-w-32"
                  size="lg"
                >
                  <GitCompare className="h-4 w-4" />
                  Compare Reports
                </Button>
              </div>
              {!isComparing && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm text-muted-foreground">Viewing:</span>
                  <Button
                    variant={selectedReport === 1 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedReport(1)}
                    disabled={!parsedData}
                  >
                    Report #1
                  </Button>
                  <Button
                    variant={selectedReport === 2 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedReport(2)}
                    disabled={!parsedData2}
                  >
                    Report #2
                  </Button>
                </div>
              )}
              {isComparing && (
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm">
                    <CheckCircle className="h-4 w-4" />
                    Comparison Active - Viewing side-by-side analysis
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {(parsedData || parsedData2) && (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="response-times" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Response Times
              </TabsTrigger>
              <TabsTrigger value="errors" className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Errors
              </TabsTrigger>
              <TabsTrigger value="time-series" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Time Series
              </TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <OverviewDashboard
                data={getCurrentData()}
                compareData={getCurrentCompareData()}
                isComparing={isComparing}
              />
            </TabsContent>

            <TabsContent value="response-times">
              <ResponseTimeCharts
                data={getCurrentData()}
                compareData={getCurrentCompareData()}
                isComparing={isComparing}
              />
            </TabsContent>

            <TabsContent value="errors">
              <ErrorAnalysis data={getCurrentData()} compareData={getCurrentCompareData()} isComparing={isComparing} />
            </TabsContent>

            <TabsContent value="time-series">
              <TimeSeriesCharts
                data={getCurrentData()}
                compareData={getCurrentCompareData()}
                isComparing={isComparing}
              />
            </TabsContent>

            <TabsContent value="metrics">
              <PerformanceMetrics
                data={getCurrentData()}
                compareData={getCurrentCompareData()}
                isComparing={isComparing}
              />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
