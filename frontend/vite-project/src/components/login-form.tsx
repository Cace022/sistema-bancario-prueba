import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

function Alert({ type, message }: { type: "error" | "success" | "info"; message: string }) {
  const color =
    type === "success"
      ? "bg-green-100 text-green-700 border-green-400"
      : type === "error"
      ? "bg-red-100 text-red-700 border-red-400"
      : "bg-blue-100 text-blue-700 border-blue-400"

  return (
    <div className={`border p-3 rounded-md text-sm text-center ${color}`}>
      {message}
    </div>
  )
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [alert, setAlert] = useState<{ type: "error" | "success" | "info"; message: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const API_URL = "/api"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAlert(null)
    setLoading(true)

    try {
      // Validación de contraseña solo al registrarse
      if (isRegister && password.length < 8) {
        throw new Error("La contraseña debe tener al menos 8 caracteres")
      }

      const endpoint = isRegister ? `${API_URL}/register` : `${API_URL}/login`

      const body = isRegister
        ? {
            email,
            password,
            first_name: firstName,
            last_name: lastName,
            document_number: `DOC-${Math.floor(Math.random() * 1000000)}`,
            phone: "+50700000000",
            date_of_birth: "1990-01-01",
          }
        : { email, password }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        data = { message: text }
      }

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Error en la solicitud")
      }

      if (isRegister) {
        setAlert({ 
          type: "success", 
          message: "¡Cuenta creada con éxito! Ahora inicia sesión para comenzar." 
        })
        
        setFirstName("")
        setLastName("")
        setEmail("")
        setPassword("")
        
        setTimeout(() => {
          setIsRegister(false)
          setAlert(null)
        }, 2000)
        
      } else {
        setAlert({ type: "success", message: "Inicio de sesión exitoso." })
        console.log("Respuesta del servidor:", data)
        
        localStorage.setItem("token", data.access_token)
        
        localStorage.setItem("user", JSON.stringify({
          email: data.email,
          user_id: data.user_id,
          first_name: firstName || data.email.split('@')[0]
        }))
        
        navigate("/dashboard")
      }
    } catch (err: any) {
      setAlert({ type: "error", message: err.message || "Error inesperado" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <div className={cn("flex flex-col gap-6 w-full max-w-md", className)} {...props}>
        <Card className="shadow-xl">
          <CardContent className="pt-8 pb-8">
            {/* Título dentro del mismo card, sin separación */}
            <div className="text-center mb-8">
              <div className="mx-auto w-16 h-16 bg-black rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">🏦</span>
              </div>
              <h1 className="text-3xl font-bold mb-2 text-gray-900">
                {isRegister ? "Crear cuenta" : "Bienvenido"}
              </h1>
              <p className="text-gray-600">
                {isRegister
                  ? "Completa los campos para registrarte"
                  : "Inicia sesión con tu correo y contraseña"}
              </p>
            </div>

            {alert && (
              <div className="mb-4">
                <Alert type={alert.type} message={alert.message} />
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <FieldGroup>
                {isRegister && (
                  <>
                    <Field>
                      <FieldLabel htmlFor="first_name">Nombre</FieldLabel>
                      <Input
                        id="first_name"
                        type="text"
                        placeholder="Tu nombre"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                      />
                    </Field>

                    <Field>
                      <FieldLabel htmlFor="last_name">Apellido</FieldLabel>
                      <Input
                        id="last_name"
                        type="text"
                        placeholder="Tu apellido"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                      />
                    </Field>
                  </>
                )}

                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    placeholder={isRegister ? "Mínimo 8 caracteres" : "Tu contraseña"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isRegister ? 8 : undefined}
                    required
                  />
                  {isRegister && password.length > 0 && password.length < 8 && (
                    <p className="text-xs text-red-600 mt-1">
                      La contraseña debe tener al menos 8 caracteres ({password.length}/8)
                    </p>
                  )}
                </Field>

                <Field>
                  <Button type="submit" className="w-full mt-2" disabled={loading}>
                    {loading
                      ? "Procesando..."
                      : isRegister
                      ? "Registrarse"
                      : "Iniciar sesión"}
                  </Button>

                  <FieldDescription className="text-center mt-4">
                    {isRegister ? (
                      <>
                        ¿Ya tienes cuenta?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setIsRegister(false)
                            setAlert(null)
                          }}
                          className="text-black font-semibold underline-offset-4 hover:underline"
                        >
                          Inicia sesión
                        </button>
                      </>
                    ) : (
                      <>
                        ¿No tienes cuenta?{" "}
                        <button
                          type="button"
                          onClick={() => {
                            setIsRegister(true)
                            setAlert(null)
                          }}
                          className="text-black font-semibold underline-offset-4 hover:underline"
                        >
                          Regístrate
                        </button>
                      </>
                    )}
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600">
          Al continuar, aceptas nuestros{" "}
          <a href="#" className="underline hover:text-black">
            Términos de servicio
          </a>{" "}
          y{" "}
          <a href="#" className="underline hover:text-black">
            Política de privacidad
          </a>
        </p>
      </div>
    </div>
  )
}