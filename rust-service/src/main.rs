use axum::{routing::post, Json, Router};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct UppercaseRequest {
    text: String,
}

#[derive(Serialize)]
struct UppercaseResponse {
    result: String,
}

async fn uppercase(Json(body): Json<UppercaseRequest>) -> Json<UppercaseResponse> {
    Json(UppercaseResponse {
        result: body.text.to_uppercase(),
    })
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let app = Router::new().route("/uppercase", post(uppercase));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:8081").await?;

    axum::serve(listener, app).await?;
    Ok(())
}
