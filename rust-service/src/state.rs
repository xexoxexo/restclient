use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub internal_secret: Arc<String>,
}

impl AppState {
    pub fn new(internal_secret: String) -> Self {
        Self {
            internal_secret: Arc::new(internal_secret),
        }
    }
}
