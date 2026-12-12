use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    pub addr: String,
    pub internal_secret: String,
}

impl Config {
    pub fn from_env() -> Self {
        Self {
            addr: env::var("RUST_SERVICE_ADDR").unwrap_or_else(|_| "0.0.0.0:8081".to_string()),
            internal_secret: env::var("RUST_INTERNAL_SECRET")
                .unwrap_or_else(|_| "dev-secret-change-me".to_string()),
        }
    }
}
