"""
Prometheus metrics for Auth Service
Implements the 4 required metrics for the academic project:
1. Latency (response time)
2. Throughput (requests per second) 
3. Errors per second
4. CPU usage
"""

import time
import psutil
import threading
from typing import Callable
from prometheus_client import Counter, Histogram, Gauge, generate_latest, CONTENT_TYPE_LATEST
from fastapi import Request, Response
from fastapi.responses import Response as FastAPIResponse
from starlette.middleware.base import BaseHTTPMiddleware

# 1. Latency (Response Time)
http_request_duration = Histogram(
    'http_request_duration_seconds',
    'Duration of HTTP requests in seconds',
    ['method', 'endpoint', 'status_code']
)

# 2. Throughput (Requests per Second)
http_requests_total = Counter(
    'http_requests_total',
    'Total number of HTTP requests',
    ['method', 'endpoint', 'status_code']
)

# 3. Errors per Second
http_errors_total = Counter(
    'http_errors_total', 
    'Total number of HTTP errors',
    ['method', 'endpoint', 'error_type']
)

# 4. CPU Usage
system_cpu_usage = Gauge(
    'system_cpu_usage_percent',
    'Current CPU usage percentage'
)

# Business-specific metrics for authentication
auth_login_attempts = Counter(
    'auth_login_attempts_total',
    'Total login attempts',
    ['status']  # success, failed, invalid
)

auth_active_sessions = Gauge(
    'auth_active_sessions',
    'Current number of active user sessions'
)

class PrometheusMiddleware(BaseHTTPMiddleware):
    """FastAPI middleware to collect HTTP metrics"""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Skip metrics endpoint to avoid recursion
        if request.url.path == "/metrics":
            return await call_next(request)
            
        start_time = time.time()
        
        # Track active login attempts
        if request.url.path.startswith("/login"):
            auth_active_sessions.inc()
        
        try:
            # Process request
            response = await call_next(request)
            
            # Calculate duration
            duration = time.time() - start_time
            
            # Extract metrics labels
            method = request.method
            endpoint = request.url.path
            status_code = response.status_code
            status_str = str(status_code)
            
            # Record metrics
            http_request_duration.labels(
                method=method, 
                endpoint=endpoint, 
                status_code=status_str
            ).observe(duration)
            
            http_requests_total.labels(
                method=method,
                endpoint=endpoint, 
                status_code=status_str
            ).inc()
            
            # Count errors (4xx and 5xx)
            if status_code >= 400:
                error_type = "client_error" if status_code < 500 else "server_error"
                http_errors_total.labels(
                    method=method,
                    endpoint=endpoint,
                    error_type=error_type
                ).inc()
                
                # Track failed logins specifically
                if endpoint.startswith("/login"):
                    auth_login_attempts.labels(status="failed").inc()
            elif endpoint.startswith("/login") and status_code == 200:
                auth_login_attempts.labels(status="success").inc()
                
            return response
            
        except Exception as e:
            # Handle exceptions
            duration = time.time() - start_time
            
            http_request_duration.labels(
                method=request.method,
                endpoint=request.url.path,
                status_code="500"
            ).observe(duration)
            
            http_errors_total.labels(
                method=request.method,
                endpoint=request.url.path,
                error_type="server_error"
            ).inc()
            
            raise e
        finally:
            # Cleanup active sessions tracker
            if request.url.path.startswith("/login"):
                auth_active_sessions.dec()

def update_cpu_metrics():
    """Update CPU usage metric"""
    try:
        cpu_percent = psutil.cpu_percent(interval=1)
        system_cpu_usage.set(cpu_percent)
    except Exception as e:
        print(f"Error updating CPU metrics: {e}")

def start_cpu_monitoring():
    """Start background CPU monitoring"""
    def monitor_cpu():
        while True:
            try:
                update_cpu_metrics()
                time.sleep(5)  # Update every 5 seconds
            except Exception as e:
                print(f"CPU monitoring error: {e}")
                time.sleep(10)  # Wait longer on error
    
    thread = threading.Thread(target=monitor_cpu, daemon=True)
    thread.start()
    print("🔍 CPU monitoring started")

async def get_metrics() -> FastAPIResponse:
    """Endpoint to expose Prometheus metrics"""
    metrics_data = generate_latest()
    return FastAPIResponse(
        content=metrics_data,
        media_type=CONTENT_TYPE_LATEST
    )

# Helper functions for business logic
def record_login_success():
    """Record successful login"""
    auth_login_attempts.labels(status="success").inc()

def record_login_failure():
    """Record failed login"""
    auth_login_attempts.labels(status="failed").inc()

def record_invalid_login():
    """Record invalid login attempt"""
    auth_login_attempts.labels(status="invalid").inc()