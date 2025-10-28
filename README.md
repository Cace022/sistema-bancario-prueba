# 🏦 Sistema Bancario Troya

Sistema bancario completo y moderno construido con tecnologías de alto rendimiento. Implementa arquitectura distribuida con base de datos contable especializada (TigerBeetle) para garantizar transacciones ACID y manejo preciso de dinero sin errores de punto flotante.

## 📖 Sobre el Proyecto

Este sistema bancario fue diseñado desde cero para demostrar buenas prácticas en desarrollo de aplicaciones financieras críticas:

- **Backend en Rust**: Seguridad de tipos, zero-cost abstractions y manejo de memoria sin garbage collector
- **TigerBeetle**: Motor contable distribuido diseñado específicamente para finanzas, garantiza consistencia ACID
- **PostgreSQL**: Gestión de usuarios, metadatos y auditoría
- **React + TypeScript**: Interfaz moderna y type-safe
- **Docker**: Portabilidad total - funciona igual en Windows, Linux y Mac
- **JWT**: Autenticación stateless y segura

## 🚀 Tecnologías

### Backend
- **Rust 1.70+** - Lenguaje de programación de sistemas
- **Axum** - Framework web async de alto rendimiento
- **TigerBeetle** - Base de datos contable distribuida (transacciones en microsegundos)
- **PostgreSQL 15** - Base de datos relacional
- **JWT** - JSON Web Tokens para autenticación
- **SQLx** - Driver SQL async con verificación en tiempo de compilación

### Frontend
- **Vite 5** - Build tool y dev server ultra-rápido
- **React 18** - UI library con hooks
- **TypeScript** - JavaScript con tipos estáticos
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - Cliente HTTP

### DevOps
- **Docker & Docker Compose** - Containerización
- **Podman** - Alternativa compatible a Docker (opcional)

## 📋 Requisitos Previos

### Opción 1: Docker (Recomendado)
- **Docker Desktop** instalado y corriendo
- **Docker Compose** (incluido en Docker Desktop)

### Opción 2: Podman (Alternativa a Docker)
```bash
# Linux
sudo apt install podman podman-compose

# Mac (con Homebrew)
brew install podman podman-compose

# Windows
winget install RedHat.Podman
```

**Nota**: Si usas Podman, reemplaza `docker-compose` por `podman-compose` en todos los comandos.

## 🛠️ Instalación Rápida

### 🪟 Windows (Descarga Directa - Recomendado)

1. **Descarga** `Troya.rar` desde [Releases](https://github.com/Cace022/sistema-bancario-prueba/releases)
2. **Descomprime** el archivo en tu ubicación preferida
3. **Abre PowerShell** en la carpeta descomprimida (Shift + Click Derecho → "Abrir ventana de PowerShell aquí")

⚠️ **IMPORTANTE - Limpia instalaciones previas**:

Si ya ejecutaste este proyecto antes, limpia los contenedores y volúmenes:
```powershell
# Detener y eliminar todo lo anterior
docker-compose down -v

# Limpiar volúmenes huérfanos
docker volume prune -f

# (Opcional) Limpiar todo Docker
docker system prune -af
```

4. **Levanta los servicios**:
```powershell
docker-compose up -d
```

5. **Verifica que todo arrancó**:
```powershell
docker-compose ps
```

6. **Accede a la aplicación**:
   - 🌐 Frontend: http://localhost:5173
   - 🔧 API: http://localhost:5000
   - 📊 PostgreSQL: localhost:5432
   - 💰 TigerBeetle: localhost:3000

---

### 🐧 Linux / Mac (Desde Git)
```bash
# Clonar repositorio
git clone https://github.com/Cace022/sistema-bancario-prueba.git
cd sistema-bancario-prueba

# Limpiar instalaciones previas
docker-compose down -v
docker volume prune -f

# Configurar variables de entorno
cp .env.example .env
# Edita .env si necesitas cambiar puertos o credenciales

# Levantar servicios
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f
```

### 🦭 Usando Podman
```bash
# Reemplaza 'docker-compose' por 'podman-compose'
podman-compose up -d

# Ver estado
podman ps
```

## 📁 Estructura del Proyecto
```
troya/
├── src/                         # Backend Rust
│   ├── handlers/               # Controladores HTTP (endpoints)
│   ├── services/               # Lógica de negocio
│   │   ├── account_service.rs  # Gestión de cuentas
│   │   ├── auth_service.rs     # Autenticación JWT
│   │   ├── transaction_service.rs
│   │   └── tigerbeetle_service.rs
│   ├── models/                 # Modelos de datos (structs)
│   ├── routes/                 # Definición de rutas REST
│   ├── middleware/             # Middleware de autenticación
│   └── repositories/           # Capa de acceso a datos
├── frontend/
│   └── vite-project/           # Frontend React + Vite
│       ├── src/
│       │   ├── components/ui/  # Componentes reutilizables
│       │   ├── pages/          # Páginas (Login, Dashboard)
│       │   └── lib/            # Utilidades
│       └── package.json
├── migrations/                  # Migraciones SQL de PostgreSQL
├── docker-compose.yml          # Orquestación de servicios
├── Dockerfile                  # Imagen del backend
├── Dockerfile.frontend         # Imagen del frontend
├── .env.example                # Plantilla de variables de entorno
└── README.md
```

## 🔑 Funcionalidades Actuales

### ✅ Autenticación y Seguridad
- Registro de usuarios con validación
- Login con JWT (tokens de 24h)
- Logout con invalidación de sesión
- Refresh token para renovar sesiones
- Middleware de autenticación en todas las rutas protegidas
- Hash de contraseñas con bcrypt

### ✅ Gestión de Cuentas
- Creación automática de cuenta TigerBeetle al registrarse
- Consulta de balance en tiempo real
- Visualización de UUID de cuenta para transferencias
- Cada usuario tiene una cuenta bancaria única

### ✅ Transacciones Bancarias
- **Depósitos**: Agregar fondos a tu cuenta
- **Retiros**: Retirar dinero (con validación de saldo)
- **Transferencias**: Enviar dinero entre cuentas usando UUID
- **Historial**: Ver todas tus transacciones pasadas con timestamps
- Todas las transacciones son atómicas (ACID) gracias a TigerBeetle

## 🚧 Roadmap - Próximas Funcionalidades

### 📅 Fase 2 - Chat con IA (Planeado)

**Estado**: No implementado  
**Razón**: Requiere revisión exhaustiva de seguridad y permisos

Se planea integrar un asistente de IA usando **Model Context Protocol (MCP)** para permitir operaciones mediante lenguaje natural:

#### Capacidades Planeadas:
- 💬 "Transfiere $100 a la cuenta abc-123-xyz" → Ejecuta transferencia
- 💰 "¿Cuánto dinero tengo?" → Consulta saldo
- 📊 "Muéstrame mis últimas 5 transacciones" → Lista historial
- 🔍 "¿Cuánto gasté este mes?" → Análisis de transacciones

#### Consideraciones de Seguridad:
Antes de implementar, se debe garantizar:
- ✅ Confirmación explícita del usuario para acciones críticas
- ✅ Rate limiting para prevenir abuso
- ✅ Validación estricta de intenciones de la IA
- ✅ Logs de auditoría de todas las acciones ejecutadas por IA
- ✅ Límites de monto para transacciones vía IA
- ✅ Autenticación reforzada para operaciones sensibles

**Contribuciones bienvenidas** en esta área si tienes experiencia con LLMs y seguridad.

### 🔮 Otras Mejoras Planeadas:
- [ ] Notificaciones en tiempo real (WebSockets)
- [ ] Exportar historial a PDF/CSV
- [ ] Gráficos de gastos mensuales
- [ ] Límites de transferencia configurables
- [ ] Autenticación de dos factores (2FA)
- [ ] API REST documentada con OpenAPI/Swagger

## 🧪 Testing
```bash
# Backend (Rust)
cargo test

# Frontend
cd frontend/vite-project
npm test
```

## 📝 Variables de Entorno

Copia `.env.example` a `.env` y ajusta según necesites:
```env
# PostgreSQL
DATABASE_URL=postgresql://troyauser:troyapass@postgres:5432/troyabank
POSTGRES_USER=troyauser
POSTGRES_PASSWORD=troyapass
POSTGRES_DB=troyabank

# TigerBeetle
TIGERBEETLE_ADDRESS=tigerbeetle:3000

# JWT
JWT_SECRET=cambiar-en-produccion-por-secreto-seguro
JWT_EXPIRATION_HOURS=24

# Server
PORT=5000

# Cuenta del Banco (para depósitos iniciales)
BANK_ACCOUNT_UUID=00000000-0000-0000-0000-000000000001
BANK_INITIAL_BALANCE=10000000000  # $100 millones en centavos
```

## 🐛 Troubleshooting

### TigerBeetle no arranca
```bash
docker-compose down -v
docker volume rm sistema-bancario-prueba_tigerbeetle_data
docker-compose up -d
```

### Frontend no recarga cambios en desarrollo
```bash
docker-compose restart frontend

# En el navegador:
# Ctrl + Shift + R (Windows/Linux)
# Cmd + Shift + R (Mac)
```

### Error "port already in use"
```bash
# Ver qué está usando el puerto
docker ps
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # Linux/Mac

# Detener todo y reiniciar
docker-compose down
docker-compose up -d
```

### Limpiar TODO y empezar de cero
```bash
docker-compose down -v
docker system prune -af
docker volume prune -f
docker-compose build --no-cache
docker-compose up -d
```

### Logs de depuración
```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f api
docker-compose logs -f frontend
docker-compose logs -f tigerbeetle
```

## 👤 Autor

**[@Cace022](https://github.com/Cace022)**
