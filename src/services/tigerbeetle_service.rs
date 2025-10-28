use std::sync::Arc;
use tigerbeetle_unofficial_sys::generated_safe::AccountFlags;
use tigerbeetle_unofficial as tb;
use uuid::Uuid;

#[derive(Clone)]
pub struct TigerBeetleService {
    client: Arc<tb::Client>,
}

impl TigerBeetleService {
    pub fn new(client: Arc<tb::Client>) -> Self {
        Self { client }
    }

    /// Crear una cuenta en TigerBeetle
    /// Si es la cuenta del banco (UUID especial), NO aplica restricciones
    /// Si es cuenta de usuario, SI aplica proteccion contra sobregiros
    pub async fn create_account(
        &self,
        account_id: Uuid,
        user_id: Uuid,
        initial_balance: u64,
    ) -> Result<(), anyhow::Error> {
        // Convertir UUID a u128 para TigerBeetle
        let tb_account_id = self.uuid_to_u128(account_id);
        let tb_user_data = self.uuid_to_u128(user_id);

        // CLAVE: Detectar si es la cuenta del banco
        let bank_uuid = Uuid::parse_str("11111111-1111-1111-1111-111111111111").unwrap();
        let is_bank_account = account_id == bank_uuid;

        // Crear cuenta segun el tipo
        let account = if is_bank_account {
            // Cuenta del banco: SIN FLAGS = puede "crear" dinero
            tracing::info!("🏦 Creando cuenta del BANCO (sin restricciones)");
            tb::Account::new(tb_account_id, 1, 1)
                .with_user_data_128(tb_user_data)
        } else {
            // Cuenta de usuario: CON FLAGS = no puede gastar mas de lo que tiene
            tracing::debug!("👤 Creando cuenta de usuario (con proteccion)");
            tb::Account::new(tb_account_id, 1, 1)
                .with_user_data_128(tb_user_data)
                .with_flags(AccountFlags::DEBITS_MUST_NOT_EXCEED_CREDITS)
        };

        self.client.create_accounts(vec![account]).await?;

        Ok(())
    }

    /// Obtener informacion de una cuenta
    pub async fn get_account(&self, account_id: Uuid) -> Result<tb::Account, anyhow::Error> {
        let tb_account_id = self.uuid_to_u128(account_id);
        let accounts = self.client.lookup_accounts(vec![tb_account_id]).await?;

        accounts.into_iter().next()
            .ok_or_else(|| anyhow::anyhow!("Cuenta no encontrada en TigerBeetle"))
    }

    /// Obtener saldo de una cuenta
    pub async fn get_account_balance(&self, account_id: Uuid) -> Result<u64, anyhow::Error> {
        let account = self.get_account(account_id).await?;

        // En TigerBeetle, el saldo disponible es: credits_posted - debits_posted
        let balance = account.credits_posted().saturating_sub(account.debits_posted());
        Ok(balance as u64)
    }

    /// Realizar una transferencia
    pub async fn create_transfer(
        &self,
        from_account_id: Uuid,
        to_account_id: Uuid,
        amount: u64,
    ) -> Result<(), anyhow::Error> {
        let transfer_id = self.generate_transfer_id();
        let debit_account_id = self.uuid_to_u128(from_account_id);
        let credit_account_id = self.uuid_to_u128(to_account_id);

        let transfer = tb::Transfer::new(transfer_id)
            .with_debit_account_id(debit_account_id)
            .with_credit_account_id(credit_account_id)
            .with_ledger(1)
            .with_code(1)
            .with_amount(amount as u128);

        self.client.create_transfers(vec![transfer]).await?;
        Ok(())
    }

    /// Obtener numero de cuentas (health check mejorado)
    pub async fn get_accounts_count(&self) -> Result<usize, anyhow::Error> {
        // Estrategia: crear una cuenta de prueba temporal
        let test_account_id = Uuid::new_v4();
        let test_user_id = Uuid::new_v4();

        // Intentar crear una cuenta con saldo 0
        match self.create_account(test_account_id, test_user_id, 0).await {
            Ok(_) => {
                // Si se creo exitosamente, TigerBeetle esta funcionando
                // En una implementacion real, aqui contarias las cuentas existentes
                // Por ahora retornamos un valor simulado
                Ok(1)
            }
            Err(e) => {
                // Si falla por "cuenta ya existe", tambien es una respuesta valida
                if e.to_string().contains("exists") {
                    Ok(1)
                } else {
                    Err(anyhow::anyhow!("TigerBeetle no responde: {}", e))
                }
            }
        }
    }

    /// Generar numero de cuenta unico
    pub fn generate_account_number(&self, user_id: Uuid) -> String {
        format!("001-{:08}", user_id.as_u128() % 100000000)
    }

    /// Generar ID unico para transferencia
    fn generate_transfer_id(&self) -> u128 {
        Uuid::new_v4().as_u128()
    }

    // Helper para convertir UUID a u128
    fn uuid_to_u128(&self, uuid: Uuid) -> u128 {
        uuid.as_u128()
    }

    /// Verificar salud de TigerBeetle
    pub async fn check_health(&self) -> Result<bool, anyhow::Error> {
        // Intentar una operacion simple de lookup
        let test_account_id = Uuid::new_v4();

        match self.get_account(test_account_id).await {
            Ok(_) => Ok(true), // Esto no deberia pasar normalmente
            Err(e) => {
                // Si el error es "cuenta no encontrada", TigerBeetle esta respondiendo
                if e.to_string().contains("no encontrada") || e.to_string().contains("not found") {
                    Ok(true)
                } else {
                    // Cualquier otro error significa problemas de conexion
                    Ok(false)
                }
            }
        }
    }
}