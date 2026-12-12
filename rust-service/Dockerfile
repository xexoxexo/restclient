# Stage 1: Kompilasi binary rilis
FROM rust:1-slim-bookworm AS builder

WORKDIR /app

COPY Cargo.toml Cargo.lock ./
COPY src ./src

RUN cargo build --release --locked --bin rust-service

# Stage 2: Runtime image minimal
FROM debian:bookworm-slim AS runtime

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --uid 1001 --create-home appuser

WORKDIR /app

COPY --from=builder /app/target/release/rust-service /usr/local/bin/rust-service

USER appuser

ENV RUST_SERVICE_ADDR=0.0.0.0:8081 \
    RUST_LOG=rust_service=info,tower_http=info

EXPOSE 8081

CMD ["rust-service"]
