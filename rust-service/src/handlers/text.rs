use axum::Json;
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
pub struct UppercaseRequest {
    pub text: String,
}

#[derive(Serialize)]
pub struct UppercaseResponse {
    pub result: String,
}

pub async fn uppercase(Json(body): Json<UppercaseRequest>) -> Json<UppercaseResponse> {
    Json(UppercaseResponse {
        result: body.text.to_uppercase(),
    })
}
