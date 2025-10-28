# 🏦 Sistema Bancario Troya

Sistema bancario completo construido con Rust, TigerBeetle, PostgreSQL y React.

## 🚀 Tecnologías

### Backend
- **Rust** - Lenguaje de programación
- **Axum** - Framework web
- **TigerBeetle** - Base de datos contable distribuida
- **PostgreSQL** - Base de datos relacional

### Frontend
- **React** - UI Framework
- **TypeScript** - Lenguaje tipado
- **Vite** - Build tool
- **Tailwind CSS** - Estilos

## 📋 Requisitos

- Docker & Docker Compose
- Rust 1.70+ (para desarrollo local)
- Node.js 18+ (para desarrollo local)

## 🛠️ Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/Cace022/sistema-bancario-prueba.git
cd sistema-bancario-prueba
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
# Edita .env con tus configuraciones
```

### 3. Levantar con Docker
```bash
docker-compose up -d
```

### 4. Acceder a la aplicación
- **Frontend**: http://localhost:5173
- **API**: http://localhost:5000
- **PostgreSQL**: localhost:5432
- **TigerBeetle**: localhost:3000

## 📁 Estructura del Proyecto
```
troya/
├── src/                    # Código Rust del backend
│   ├── handlers/          # Controladores de rutas
│   ├── services/          # Lógica de negocio
│   ├── models/            # Modelos de datos
│   ├── routes/            # Definición de rutas
│   └── middleware/        # Middleware de autenticación
├── frontend/
│   └── vite-project/      # Aplicación React
│       ├── src/
│       │   ├── components/
│       │   └── pages/
│       └── package.json
├── docker-compose.yml     # Configuración de servicios
├── Dockerfile             # Imagen del backend
├── Dockerfile.frontend    # Imagen del frontend
└── README.md
```

## 🔑 Funcionalidades

### Autenticación
- ✅ Registro de usuarios
- ✅ Login con JWT
- ✅ Logout
- ✅ Refresh token

### Cuentas
- ✅ Creación automática de cuenta al registrarse
- ✅ Consulta de balance
- ✅ Visualización de ID de cuenta

### Transacciones
- ✅ Depósitos
- ✅ Retiros
- ✅ Transferencias entre cuentas
- ⚠️ Historial de transacciones (en desarrollo)

## 🧪 Testing
```bash
# Backend
cargo test

# Frontend
cd frontend/vite-project
npm test
```

## 📝 Variables de Entorno

Ver `.env.example` para la lista completa de variables requeridas.

## 🐛 Troubleshooting

### TigerBeetle no arranca
```bash
docker-compose down -v
docker volume rm troya_tigerbeetle_data
docker-compose up -d
```

### Frontend no se actualiza
```bash
docker-compose restart frontend
# En el navegador: Ctrl + Shift + R
```

## 📄 Licencia

MIT

## 👥 Autor

- [@Cace022](https://github.com/Cace022)

## 🙏 Agradecimientos

- TigerBeetle por su increíble base de datos contable
- La comunidad de Rust
