# ==============================================================================
# DOCKERFILE UNTUK GOLANG BACKEND (ROOT DIRECTORY)
# ==============================================================================

# STAGE 1: Builder
FROM golang:1.23-alpine AS builder

WORKDIR /app

RUN apk add --no-cache git ca-certificates tzdata

# Salin source code backend
COPY backend/ .

# Unduh seluruh dependensi dan generate go.sum secara otomatis di dalam container
RUN go mod tidy

# Kompilasi binary Go
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o /app/school-api ./main.go

# STAGE 2: Minimalist Production Runner
FROM alpine:3.20

WORKDIR /app

RUN apk --no-cache add ca-certificates tzdata \
    && addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/school-api /app/school-api

ENV TZ=Asia/Jakarta

USER appuser

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:8080/health || exit 1

ENTRYPOINT ["/app/school-api"]
