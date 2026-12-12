use axum::{
    extract::DefaultBodyLimit,
    middleware,
    routing::{get, post},
    Router,
};
use tower_http::trace::TraceLayer;

use crate::{
    handlers::{health::health, text::uppercase},
    middleware::require_internal_secret,
    state::AppState,
};

pub fn build_router(state: AppState) -> Router {
    let protected_routes = Router::new()
        .route("/uppercase", post(uppercase))
        .route_layer(middleware::from_fn_with_state(
            state.clone(),
            require_internal_secret,
        ));

    Router::new()
        .route("/health", get(health))
        .merge(protected_routes)
        .layer(DefaultBodyLimit::max(64 * 1024))
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
