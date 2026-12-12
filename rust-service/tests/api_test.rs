use axum::{
    body::Body,
    http::{Request, StatusCode},
    Router,
};
use http_body_util::BodyExt;
use rust_service::{routes::build_router, state::AppState};
use tower::ServiceExt;

fn test_app() -> Router {
    build_router(AppState::new("test-secret".to_string()))
}

#[tokio::test]
async fn health_endpoint_returns_ok() {
    let response = test_app()
        .oneshot(
            Request::builder()
                .uri("/health")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn uppercase_rejects_missing_secret() {
    let response = test_app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/uppercase")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"text":"halo"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn uppercase_returns_uppercased_text() {
    let response = test_app()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/uppercase")
                .header("content-type", "application/json")
                .header("x-internal-secret", "test-secret")
                .body(Body::from(r#"{"text":"laravel rust"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::OK);
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    let json: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
    assert_eq!(json["result"], "LARAVEL RUST");
}
