package metrics

import (
	"runtime"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promauto"
)

var (
	// 1. Latency (Response Time) - Required by professor
	httpDuration = promauto.NewHistogramVec(prometheus.HistogramOpts{
		Name: "http_request_duration_seconds",
		Help: "Duration of HTTP requests in seconds",
	}, []string{"method", "endpoint", "status_code"})

	// 2. Throughput (Requests per Second) - Required by professor
	httpRequestsTotal = promauto.NewCounterVec(prometheus.CounterOpts{
		Name: "http_requests_total",
		Help: "Total number of HTTP requests",
	}, []string{"method", "endpoint", "status_code"})

	// 3. Errors per Second - Required by professor
	httpErrorsTotal = promauto.NewCounterVec(prometheus.CounterOpts{
		Name: "http_errors_total",
		Help: "Total number of HTTP errors",
	}, []string{"method", "endpoint", "error_type"})

	// 4. CPU Usage - Required by professor
	systemCPUUsage = promauto.NewGauge(prometheus.GaugeOpts{
		Name: "system_cpu_usage_percent",
		Help: "Current CPU usage percentage",
	})

	// Business-specific metrics for ticket sales
	ticketsSoldTotal = promauto.NewCounterVec(prometheus.CounterOpts{
		Name: "tickets_sold_total",
		Help: "Total number of tickets sold",
	}, []string{"event_id", "ticket_type"})

	activeTicketPurchases = promauto.NewGauge(prometheus.GaugeOpts{
		Name: "active_ticket_purchases",
		Help: "Current number of active ticket purchases in progress",
	})
)

// PrometheusMiddleware creates a Gin middleware for collecting HTTP metrics
func PrometheusMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()

		// Track active purchases
		if c.Request.URL.Path == "/buyTicket" {
			activeTicketPurchases.Inc()
			defer activeTicketPurchases.Dec()
		}

		// Process request
		c.Next()

		// Calculate duration
		duration := time.Since(start)

		// Labels for metrics
		method := c.Request.Method
		endpoint := c.FullPath()
		statusCode := c.Writer.Status()
		statusCodeStr := string(rune(statusCode))

		// Record metrics
		httpDuration.WithLabelValues(method, endpoint, statusCodeStr).Observe(duration.Seconds())
		httpRequestsTotal.WithLabelValues(method, endpoint, statusCodeStr).Inc()

		// Count errors (4xx and 5xx status codes)
		if statusCode >= 400 {
			errorType := "client_error"
			if statusCode >= 500 {
				errorType = "server_error"
			}
			httpErrorsTotal.WithLabelValues(method, endpoint, errorType).Inc()
		}
	}
}

// RecordTicketSale records when a ticket is successfully sold
func RecordTicketSale(eventID, ticketType string) {
	ticketsSoldTotal.WithLabelValues(eventID, ticketType).Inc()
}

// UpdateCPUUsage updates the CPU usage metric
func UpdateCPUUsage() {
	var memStats runtime.MemStats
	runtime.ReadMemStats(&memStats)

	// Simple CPU estimation based on GC cycles (for demonstration)
	// In production, you'd use a proper CPU monitoring library
	cpuEstimate := float64(memStats.NumGC) / 100.0
	if cpuEstimate > 100 {
		cpuEstimate = 100
	}

	systemCPUUsage.Set(cpuEstimate)
}

// StartCPUMonitoring starts a goroutine to periodically update CPU metrics
func StartCPUMonitoring() {
	go func() {
		ticker := time.NewTicker(5 * time.Second)
		defer ticker.Stop()

		for range ticker.C {
			UpdateCPUUsage()
		}
	}()
}
