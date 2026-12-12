use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};

use crate::{error::AppError, state::AppState};

pub async fn require_internal_secret(
    State(state): State<AppState>,
    req: Request,
    next: Next,
) -> Result<Response, AppError> {
    let header_secret = req
        .headers()
        .get("x-internal-secret")
        .and_then(|v| v.to_str().ok());

    match header_secret {
        Some(secret) if secret == state.internal_secret.as_str() => Ok(next.run(req).await),
        _ => Err(AppError::Unauthorized),
    }
}
