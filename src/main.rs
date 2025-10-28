pub mod config;
pub mod database;
pub mod models;
pub mod routes;
pub mod handlers;
pub mod services;
pub mod repositories;
mod middleware;

use std::net::SocketAddr;
use tracing_subscriber;
use uuid::Uuid;
use std::io::{self, Write};

#[tokio::main]
async fn main() {
    // 1. Configurar logging y asegurar salida inmediata
    setup_logging();
    io::stdout().flush().unwrap();

    // 2. Cargar configuracion con chequeo de diagnostico
    let config = match config::Config::from_env_with_diagnostics() {
        Ok(c) => {
            println!("✅ Configuracion cargada correctamente.");
            println!("   - DATABASE_URL: {}", if c.database_url.starts_with("postgres://") { "OK (oculto)" } else { "ERROR" });
            println!("   - TIGERBEETLE_ADDRESS: {}", c.tigerbeetle_address);
            println!("🚀 Iniciando Sistema Bancario HNL en puerto: {}", c.port);
            io::stdout().flush().unwrap();
            c
        },
        Err(e) => {
            eprintln!("❌ ERROR CRITICO AL CARGAR CONFIGURACION: {}", e);
            eprintln!("   Asegurese de que el archivo .env sea accesible y las variables esten definidas.");
            std::process::exit(1);
        }
    };

    // 3. Conectar a bases de datos con manejo de error explicito
    let connections = match database::connect_to_databases(&config).await {
        Ok(c) => {
            println!("✅ Conexiones a bases de datos inicializadas.");
            io::stdout().flush().unwrap();
            c
        }
        Err(e) => {
            eprintln!("❌ ERROR CRITICO AL CONECTAR A BASES DE DATOS:");
            eprintln!("   Detalle: {}", e);
            eprintln!("   Verifique que los servicios de 'postgres' y 'tigerbeetle' esten accesibles en sus host/puertos configurados.");
            std::process::exit(1);
        }
    };

    // 4. Probar conexiones
    test_database_connections(&connections).await;

    // 5. INICIALIZAR CUENTA DEL BANCO
    initialize_bank_account(&connections.tb_client, &config).await;

    // 6. Crear estado de la aplicacion
    let app_state = routes::AppState::new(
        connections.db_pool,
        connections.tb_client,
        config.clone(),
    );

    // 7. Configurar y ejecutar servidor
    let app = routes::create_router(app_state);
    start_server(app, config).await;
}

fn setup_logging() {
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .with_target(false)
        .init();

    println!("📝 Logging configurado");
}

async fn test_database_connections(connections: &database::DatabaseConnections) {
    println!("🔍 Probando conexiones a bases de datos...");

    match database::test_pg_connection(&connections.db_pool).await {
        Ok(_) => println!("✅ PostgreSQL: Conexion exitosa"),
        Err(e) => {
            eprintln!("❌ PostgreSQL: Error de conexion - {}", e);
            std::process::exit(1);
        }
    }

    match database::test_tb_connection(&connections.tb_client).await {
        Ok(_) => println!("✅ TigerBeetle: Conexion exitosa"),
        Err(e) => {
            eprintln!("❌ TigerBeetle: Error de conexion - {}", e);
        }
    }
}

async fn initialize_bank_account(
    tb_client: &std::sync::Arc<tigerbeetle_unofficial::Client>,
    config: &config::Config,
) {
    println!("🏦 Inicializando cuenta del banco...");

    let tb_service = services::TigerBeetleService::new(tb_client.clone());

    // Verificar que TigerBeetle este corriendo
    if !check_tigerbeetle_health(&tb_service).await {
        eprintln!("❌ TigerBeetle no esta respondiendo, no se puede crear cuenta del banco");
        return;
    }

    let bank_uuid = config.bank_account_uuid
        .unwrap_or_else(|| Uuid::parse_str("00000000-0000-0000-0000-000000000001").unwrap());

    let bank_initial_balance = config.bank_initial_balance.unwrap_or(100_000_000_00); // $100M

    // Verificar si la cuenta ya existe
    if check_bank_account_exists(&tb_service, bank_uuid).await {
        println!("✅ Cuenta del banco ya existe, continuando...");
        
        let current_balance = tb_service.get_account_balance(bank_uuid).await.unwrap_or(0);
        println!("💰 Saldo actual del banco: ${:.2}", current_balance as f64 / 100.0);
        
        return;
    }

    // Crear la cuenta del banco (SIN restricciones gracias al cambio en create_account)
    match tb_service.create_account(bank_uuid, bank_uuid, bank_initial_balance).await {
        Ok(_) => {
            println!("✅ Cuenta del banco creada exitosamente:");
            println!("   UUID: {}", bank_uuid);
            println!("   Nota: La cuenta puede crear dinero (sin restricciones de sobregiro)");
        }
        Err(e) => {
            eprintln!("❌ Error creando cuenta del banco: {}", e);
        }
    }

    // Debug para verificar la cuenta
    debug_bank_account(&tb_service, bank_uuid).await;
}

// Funcion para debug de la cuenta banco
async fn debug_bank_account(tb_service: &services::TigerBeetleService, bank_uuid: Uuid) {
    match tb_service.get_account(bank_uuid).await {
        Ok(account) => {
            println!("🔍 DEBUG - Cuenta banco:");
            println!("   ID: {}", bank_uuid);
            println!("   Creditos: {}", account.credits_posted());
            println!("   Debitos: {}", account.debits_posted());
            println!("   Saldo neto: ${:.2}",
                     (account.credits_posted() as i64 - account.debits_posted() as i64) as f64 / 100.0);
            println!("   Ledger: {}", account.ledger());
            println!("   Code: {}", account.code());
        }
        Err(e) => {
            eprintln!("❌ Error obteniendo cuenta banco: {}", e);
        }
    }
}

async fn check_tigerbeetle_health(tb_service: &services::TigerBeetleService) -> bool {
    println!("🔍 Verificando salud de TigerBeetle...");

    match tb_service.check_health().await {
        Ok(true) => {
            println!("✅ TigerBeetle saludable");
            true
        }
        Ok(false) => {
            eprintln!("❌ TigerBeetle no responde");
            false
        }
        Err(e) => {
            eprintln!("❌ Error verificando TigerBeetle: {}", e);
            false
        }
    }
}

async fn check_bank_account_exists(tb_service: &services::TigerBeetleService, bank_uuid: Uuid) -> bool {
    match tb_service.get_account(bank_uuid).await {
        Ok(account) => {
            let balance = account.credits_posted() as i64 - account.debits_posted() as i64;
            println!("📊 Cuenta del banco encontrada - Saldo: ${:.2}", balance as f64 / 100.0);
            true
        }
        Err(_) => {
            println!("📭 Cuenta del banco no existe, se creara...");
            false
        }
    }
}

async fn start_server(app: axum::Router, config: config::Config) {
    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));
    println!("🌐 Servidor iniciando en: http://{}", addr);
    println!("📚 Endpoints disponibles:");

    // Health checks
    println!("   GET  /health - Health check basico");
    println!("   GET  /health/db - Health check con bases de datos");
    println!("   GET  /health/tigerbeetle - Health check TigerBeetle");

    // Autenticacion (publicos)
    println!("   🟢 POST /register - Registrar nuevo usuario");
    println!("   🟢 POST /login - Iniciar sesion");
    println!("   🔐 POST /logout - Cerrar sesion");
    println!("   🔐 POST /refresh - Refrescar token");

    // Usuario (requieren autenticacion)
    println!("   🔐 GET  /me/current_user - Obtener informacion del usuario actual");
    println!("   🔐 PUT  /me/update_user - Actualizar informacion del usuario");
    println!("   🔐 DELETE /me/deactivate_user - Desactivar usuario");
    println!("   🔐 GET  /me/accounts - Obtener cuentas del usuario");

    // Cuentas y transacciones (requieren autenticacion)
    println!("   🔐 GET  /balance - Obtener balance");
    println!("   🔐 GET  /me/balance - Obtener balance de mi cuenta");
    println!("   🔐 POST /deposit - Realizar deposito");
    println!("   🔐 POST /withdraw - Realizar retiro");
    println!("   🔐 POST /transfer - Realizar transferencia");
    println!("   🔐 GET  /:account_id - Obtener cuenta especifica");
    println!("   🔐 GET  /transactions - Obtener historial de transacciones");

    // Informacion de autenticacion
    println!("");
    println!("   🟢 = Publico (sin autenticacion)");
    println!("   🔐 = Requiere autenticacion JWT");
    println!("   📍 Puerto: {}", config.port);

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind to address");

    println!("✅ Servidor escuchando en {}", addr);

    axum::serve(listener, app)
        .await
        .expect("Server error");
}