use axum::{
    extract::{State, Extension},
    response::{IntoResponse, Json},
    http::StatusCode,
};
use crate::{
    routes::AppState,
    middleware::AuthUser,
    services::TransactionService,
};

/// GET /api/transactions
/// Obtener historial de transacciones del usuario autenticado
pub async fn get_transaction_history(
    State(state): State<AppState>,
    Extension(auth_user): Extension<AuthUser>,
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    
    tracing::error!("🚨🚨🚨 HANDLER EJECUTÁNDOSE - user_id: {}", auth_user.user_id);
    
    let user_id = auth_user.user_id;
    tracing::debug!("🔍 Obteniendo historial para user_id: {}", user_id);
    
    match state.transaction_service.get_history_for_user(user_id).await {
        Ok(history) => {
            tracing::debug!("✅ Historial obtenido: {} transacciones", history.len());
            Ok((StatusCode::OK, Json(serde_json::json!({
                "transactions": history
            }))))
        },
        Err(e) => {
            tracing::error!("❌ Error al obtener historial: {:?}", e);
            let error_response = serde_json::json!({
                "error": "No se pudo obtener el historial",
                "details": e.to_string()
            });
            Err((StatusCode::INTERNAL_SERVER_ERROR, Json(error_response)))
        }
    }
}