# 🏦 Sistema Bancario Troya

Sistema bancario completo construido con Rust, TigerBeetle, PostgreSQL y React.

## 🚀 Tecnologías

### Backend
- **Rust** - Lenguaje de programación
- **Axum** - Framework web
- **TigerBeetle** - Base de datos contable distribuida
- **PostgreSQL** - Base de datos relacional
- **JWT** - Autenticación

### Frontend
- **Vite + React** - UI Framework
- **TypeScript** - Lenguaje tipado
- **Tailwind CSS** - Estilos

## 📋 Requisitos Previos

- **Docker Desktop** instalado y corriendo
- **Docker Compose** (incluido en Docker Desktop)

## 🛠️ Instalación Rápida

### 🪟 Windows (Opción RAR)

1. **Descarga** el archivo `Troya.rar` desde [Releases](https://github.com/Cace022/sistema-bancario-prueba/releases)
2. **Descomprime** el archivo
3. **Abre PowerShell** en la carpeta descomprimida

⚠️ **IMPORTANTE**: Si ya creaste contenedores con este proyecto antes, elimínalos primero:
```powershell
# Detener y eliminar contenedores anteriores
docker-compose down -v

# Limpiar volúmenes si es necesario
docker volume prune -f
```

4. **Ejecuta**:
```powershell
docker-compose up -d
```

5. **Accede a**:
   - Frontend: http://localhost:5173
   - API: http://localhost:5000

---

### 🐧 Linux / Mac (desde Git)
```bash
# Clonar repositorio
git clone https://github.com/Cace022/sistema-bancario-prueba.git
cd sistema-bancario-prueba

# Limpiar contenedores previos (si existen)
docker-compose down -v

# Configurar variables de entorno
cp .env.example .env

# Levantar servicios
docker-compose up -d
```

## 📁 Estructura del Proyecto
```
troya/
├── src/                    # Backend Rust
│   ├── handlers/          # Controladores de rutas
│   ├── services/          # Lógica de negocio
│   ├── models/            # Modelos de datos
│   ├── routes/            # Definición de rutas
│   └── middleware/        # Autenticación JWT
├── frontend/
│   └── vite-project/      # Frontend React + Vite
│       ├── src/
│       │   ├── components/
│       │   └── pages/
│       └── package.json
├── docker-compose.yml
├── Dockerfile
└── Dockerfile.frontend
```

## 🔑 Funcionalidades

### Autenticación
- ✅ Registro de usuarios
- ✅ Login con JWT
- ✅ Logout
- ✅ Refresh token

### Cuentas Bancarias
- ✅ Creación automática al registrarse
- ✅ Consulta de balance en tiempo real
- ✅ Visualización de ID de cuenta (UUID)

### Transacciones
- ✅ Depósitos
- ✅ Retiros
- ✅ Transferencias entre cuentas
- ⚠️ Historial de transacciones (en desarrollo)

## 🐛 Troubleshooting

### TigerBeetle no arranca
```bash
docker-compose down -v
docker volume rm sistema-bancario-prueba_tigerbeetle_data
docker-compose up -d
```

### Frontend no recarga cambios
```bash
docker-compose restart frontend
# En navegador: Ctrl + Shift + R (recarga forzada)
```

### Error "port already in use"
```bash
# Ver qué está usando el puerto
docker ps

# Detener todo
docker-compose down

# Volver a levantar
docker-compose up -d
```

### Limpiar todo y empezar de cero
```bash
docker-compose down -v
docker system prune -af
docker volume prune -f
docker-compose up -d
```

## 📝 Variables de Entorno

El archivo `.env.example` contiene todas las variables necesarias. Copia y modifica según necesites.

## 📄 Licencia

MIT

## 👤 Autor

[@Cace022](https://github.com/Cace022)
