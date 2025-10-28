use axum::{
    routing::get,
    Router,
    middleware,
};
use crate::{
    routes::AppState,
    handlers::transactions::get_transaction_history,
    middleware::auth_middleware,
};

pub fn routes(state: AppState) -> Router {
    tracing::error!("🚨 CREANDO ROUTER DE TRANSACTIONS");
    
    Router::new()
        .route("/", get(get_transaction_history))
        .layer(middleware::from_fn(auth_middleware))
        .with_state(state)
}