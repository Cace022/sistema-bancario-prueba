import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Field,
  FieldLabel,
  FieldGroup,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const API_URL = "/api"

export function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user") ?? "{}")
  const token = localStorage.getItem("token")

  const [balance, setBalance] = useState<number>(0)
  const [accountId, setAccountId] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [transactions, setTransactions] = useState<any[]>([])
  
  // Estados para mostrar/ocultar formularios
  const [showDeposit, setShowDeposit] = useState(false)
  const [showWithdraw, setShowWithdraw] = useState(false)
  const [showTransfer, setShowTransfer] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  // Estados para los formularios
  const [depositAmount, setDepositAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [transferAmount, setTransferAmount] = useState("")
  const [transferTo, setTransferTo] = useState("")

  useEffect(() => {
    if (!token) {
      navigate("/login")
      return
    }
    fetchBalance()
  }, [token, navigate])

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    })

    if (response.status === 401) {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      navigate("/login")
      throw new Error("Sesión expirada")
    }

    return response
  }

  const fetchBalance = async () => {
    try {
      const response = await fetchWithAuth(`${API_URL}/me/balance`)
      const data = await response.json()
      console.log("Balance response:", data)
      setBalance(data.current_balance || data.available_balance || 0)
      setAccountId(data.account_id || "")
    } catch (error) {
      console.error("Error al obtener balance:", error)
      setBalance(0)
      setAccountId("")
    }
  }

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      const response = await fetchWithAuth(`${API_URL}/transactions`)
      
      if (!response.ok) {
        console.error("Error en transactions:", response.status)
        setTransactions([])
        return
      }
      
      const data = await response.json()
      console.log("Transactions response:", data)
      setTransactions(data.transactions || data || [])
    } catch (error) {
      console.error("Error al obtener transacciones:", error)
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      alert("Ingresa una cantidad válida")
      return
    }

    try {
      setLoading(true)
      const response = await fetchWithAuth(`${API_URL}/deposit`, {
        method: "POST",
        body: JSON.stringify({ 
          amount_cents: Math.round(parseFloat(depositAmount) * 100),
          description: "Depósito desde web"
        }),
      })

      if (response.ok) {
        alert("✅ Depósito realizado con éxito")
        setDepositAmount("")
        setShowDeposit(false)
        fetchBalance()
      } else {
        const error = await response.json()
        console.error("Error en depósito:", error)
        alert(`❌ Error: ${error.message || error.detail || "No se pudo realizar el depósito"}`)
      }
    } catch (error: any) {
      console.error("Error:", error)
      alert(`❌ Error al realizar el depósito: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      alert("Ingresa una cantidad válida")
      return
    }

    try {
      setLoading(true)
      const response = await fetchWithAuth(`${API_URL}/withdraw`, {
        method: "POST",
        body: JSON.stringify({ 
          amount_cents: Math.round(parseFloat(withdrawAmount) * 100),
          description: "Retiro desde web"
        }),
      })

      if (response.ok) {
        alert("✅ Retiro realizado con éxito")
        setWithdrawAmount("")
        setShowWithdraw(false)
        fetchBalance()
      } else {
        const error = await response.json()
        console.error("Error en retiro:", error)
        alert(`❌ Error: ${error.message || error.detail || "No se pudo realizar el retiro"}`)
      }
    } catch (error: any) {
      console.error("Error:", error)
      alert(`❌ Error al realizar el retiro: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleTransfer = async () => {
    if (!transferAmount || parseFloat(transferAmount) <= 0 || !transferTo) {
      alert("Ingresa una cantidad y cuenta destino válidas")
      return
    }

    try {
      setLoading(true)
      const response = await fetchWithAuth(`${API_URL}/transfer`, {
        method: "POST",
        body: JSON.stringify({
          to_account_id: transferTo,
          amount_cents: Math.round(parseFloat(transferAmount) * 100),
          description: "Transferencia desde web"
        }),
      })

      if (response.ok) {
        alert("✅ Transferencia realizada con éxito")
        setTransferAmount("")
        setTransferTo("")
        setShowTransfer(false)
        fetchBalance()
      } else {
        const error = await response.json()
        console.error("Error en transferencia:", error)
        alert(`❌ Error: ${error.message || error.detail || "No se pudo realizar la transferencia"}`)
      }
    } catch (error: any) {
      console.error("Error:", error)
      alert(`❌ Error al realizar la transferencia: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetchWithAuth(`${API_URL}/logout`, { method: "POST" })
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
    } finally {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      navigate("/login")
    }
  }

  const resetForms = () => {
    setShowDeposit(false)
    setShowWithdraw(false)
    setShowTransfer(false)
    setShowHistory(false)
    setDepositAmount("")
    setWithdrawAmount("")
    setTransferAmount("")
    setTransferTo("")
  }

  const formatCurrency = (amountCents: number) => {
    const dollars = amountCents / 100
    return new Intl.NumberFormat("es-PA", {
      style: "currency",
      currency: "USD",
    }).format(dollars)
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("es-PA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-white p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        
        {/* Card de Balance */}
        <Card className="shadow-xl">
          <CardContent className="pt-8">
            {/* Header sin separación */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold mb-1">
                ¡Hola, {user.first_name || user.email?.split('@')[0] || "usuario"}! 👋
              </h1>
              <p className="text-sm text-gray-600">
                {user.email}
              </p>
              <p className="text-xs text-gray-500 mt-3">
                ID: {accountId || "Cargando..."}
              </p>
            </div>
            
            {/* Balance */}
            <div className="text-center py-6 mb-6">
              <p className="text-sm text-muted-foreground mb-2">Balance Total</p>
              <p className="text-4xl font-bold">{formatCurrency(balance)}</p>
            </div>
            
            <Button onClick={handleLogout} variant="outline" className="w-full">
              Cerrar sesión
            </Button>
          </CardContent>
        </Card>

        {/* Menú de opciones o formularios */}
        <Card>
          <CardContent className="pt-6">
            {!showDeposit && !showWithdraw && !showTransfer && !showHistory && (
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={() => setShowDeposit(true)}
                  className="h-24 flex flex-col gap-2"
                  variant="outline"
                >
                  <span className="text-2xl">💰</span>
                  <span className="text-sm">Depositar</span>
                </Button>
                <Button
                  onClick={() => setShowWithdraw(true)}
                  className="h-24 flex flex-col gap-2"
                  variant="outline"
                >
                  <span className="text-2xl">💸</span>
                  <span className="text-sm">Retirar</span>
                </Button>
                <Button
                  onClick={() => setShowTransfer(true)}
                  className="h-24 flex flex-col gap-2"
                  variant="outline"
                >
                  <span className="text-2xl">🔄</span>
                  <span className="text-sm">Transferir</span>
                </Button>
                <Button
                  onClick={() => {
                    setShowHistory(true)
                    fetchTransactions()
                  }}
                  className="h-24 flex flex-col gap-2"
                  variant="outline"
                >
                  <span className="text-2xl">📋</span>
                  <span className="text-sm">Historial</span>
                </Button>
              </div>
            )}

            {/* Formulario de Depósito */}
            {showDeposit && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold">💰 Depositar</h3>
                  <p className="text-sm text-muted-foreground">Ingresa el monto a depositar</p>
                </div>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="deposit_amount">Cantidad (USD)</FieldLabel>
                    <Input
                      id="deposit_amount"
                      type="number"
                      placeholder="0.00"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      min="0"
                      step="0.01"
                    />
                    {depositAmount && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Se depositarán {formatCurrency(Math.round(parseFloat(depositAmount) * 100))}
                      </p>
                    )}
                  </Field>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleDeposit}
                      disabled={loading || !depositAmount}
                      className="flex-1"
                    >
                      {loading ? "Procesando..." : "Confirmar"}
                    </Button>
                    <Button onClick={resetForms} variant="outline" className="flex-1">
                      Cancelar
                    </Button>
                  </div>
                </FieldGroup>
              </div>
            )}

            {/* Formulario de Retiro */}
            {showWithdraw && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold">💸 Retirar</h3>
                  <p className="text-sm text-muted-foreground">Ingresa el monto a retirar</p>
                </div>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="withdraw_amount">Cantidad (USD)</FieldLabel>
                    <Input
                      id="withdraw_amount"
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      min="0"
                      step="0.01"
                    />
                    {withdrawAmount && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Se retirarán {formatCurrency(Math.round(parseFloat(withdrawAmount) * 100))}
                      </p>
                    )}
                  </Field>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleWithdraw}
                      disabled={loading || !withdrawAmount}
                      className="flex-1"
                    >
                      {loading ? "Procesando..." : "Confirmar"}
                    </Button>
                    <Button onClick={resetForms} variant="outline" className="flex-1">
                      Cancelar
                    </Button>
                  </div>
                </FieldGroup>
              </div>
            )}

            {/* Formulario de Transferencia */}
            {showTransfer && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-semibold">🔄 Transferir</h3>
                  <p className="text-sm text-muted-foreground">Envía dinero a otra cuenta</p>
                </div>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="transfer_to">ID de Cuenta Destino</FieldLabel>
                    <Input
                      id="transfer_to"
                      type="text"
                      placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                      value={transferTo}
                      onChange={(e) => setTransferTo(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="transfer_amount">Cantidad (USD)</FieldLabel>
                    <Input
                      id="transfer_amount"
                      type="number"
                      placeholder="0.00"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                      min="0"
                      step="0.01"
                    />
                    {transferAmount && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Se transferirán {formatCurrency(Math.round(parseFloat(transferAmount) * 100))}
                      </p>
                    )}
                  </Field>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleTransfer}
                      disabled={loading || !transferAmount || !transferTo}
                      className="flex-1"
                    >
                      {loading ? "Procesando..." : "Confirmar"}
                    </Button>
                    <Button onClick={resetForms} variant="outline" className="flex-1">
                      Cancelar
                    </Button>
                  </div>
                </FieldGroup>
              </div>
            )}

            {/* Historial de Transacciones */}
            {showHistory && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">📋 Historial</h3>
                    <p className="text-sm text-muted-foreground">Tus transacciones</p>
                  </div>
                  <Button onClick={resetForms} variant="ghost" size="sm">
                    Volver
                  </Button>
                </div>
                {loading ? (
                  <p className="text-center text-muted-foreground py-8">Cargando...</p>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground text-sm">No hay transacciones aún</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {transactions.map((transaction, index) => (
                      <div
                        key={transaction.id || index}
                        className="border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              {transaction.type === "deposit" && "💰 Depósito"}
                              {transaction.type === "withdraw" && "💸 Retiro"}
                              {transaction.type === "transfer" && "🔄 Transferencia"}
                              {!transaction.type && "📝 Transacción"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {transaction.timestamp ? formatDate(transaction.timestamp) : "Fecha no disponible"}
                            </p>
                          </div>
                          <p
                            className={`text-sm font-bold ${
                              transaction.type === "deposit"
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {transaction.type === "deposit" ? "+" : "-"}
                            {formatCurrency(transaction.amount || transaction.amount_cents || 0)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Gestiona tus finanzas de forma segura
        </p>
      </div>
    </div>
  )
}