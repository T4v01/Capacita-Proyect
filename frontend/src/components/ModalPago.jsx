import React from "react";

export default function ModalPago({
  modalPagoOpen,
  claseSeleccionada,
  matriculaPendienteId,
  metodoPago,
  setMetodoPago,
  referenciaPago,
  setReferenciaPago,
  procesandoPago,
  onClose,
  onConfirmar
}) {
  if (!modalPagoOpen || !claseSeleccionada) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Completar Pago de Matrícula</h3>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <p style={{ fontSize: "14px", color: "var(--text-muted)", margin: "0 0 8px 0" }}>Tu matrícula quedó pendiente de pago por:</p>
          <h4 style={{ margin: "0 0 12px 0", fontSize: "16px", color: "var(--text-main)" }}>{claseSeleccionada.curso?.nombre}</h4>
          <div style={{ background: "var(--bg-color)", padding: "12px", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-main)" }}>Total a pagar:</span>
            <span style={{ fontSize: "20px", fontWeight: "800", color: "var(--primary)" }}>S/ {(claseSeleccionada.precio ?? 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="form-group">
          <label>Selecciona Método de Pago</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "8px" }}>
            <div
              className={`role-card ${metodoPago === "tarjeta" ? "active" : ""}`}
              onClick={() => setMetodoPago("tarjeta")}
              style={{ padding: "14px", textAlign: "left" }}
            >
              <strong style={{ color: metodoPago === "tarjeta" ? "var(--primary)" : "var(--text-main)" }}>Tarjeta</strong>
              <span>Vía MercadoPago</span>
            </div>
            <div
              className={`role-card ${metodoPago === "yape" ? "active" : ""}`}
              onClick={() => setMetodoPago("yape")}
              style={{ padding: "14px", textAlign: "left" }}
            >
              <strong style={{ color: metodoPago === "yape" ? "var(--primary)" : "var(--text-main)" }}>Yape / Plin</strong>
              <span>Comprobante</span>
            </div>
          </div>
        </div>

        {metodoPago === "tarjeta" ? (
          <div style={{ padding: "14px", background: "var(--bg-color)", borderRadius: "8px", margin: "16px 0", fontSize: "13px", color: "var(--text-muted)" }}>
            Se abrirá el checkout seguro de MercadoPago en una pestaña nueva. Al terminar el pago, tu matrícula quedará activa cuando se confirme la transacción.
          </div>
        ) : (
          <div style={{ margin: "16px 0" }}>
            <div className="form-group">
              <label>Código de operación (Yape / Plin)</label>
              <input
                type="text"
                value={referenciaPago}
                onChange={(e) => setReferenciaPago(e.target.value)}
                placeholder="Ej. 00AB1234"
              />
            </div>
            <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "0" }}>
              Realiza el pago por Yape o Plin y registra aquí el código de operación. Un administrador verificará tu comprobante para activar la matrícula.
            </p>
          </div>
        )}

        <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ flex: 1 }}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ flex: 1 }}
            disabled={procesandoPago}
            onClick={onConfirmar}
          >
            {procesandoPago ? "Procesando..." : metodoPago === "tarjeta" ? "Pagar con MercadoPago" : "Registrar Comprobante"}
          </button>
        </div>
      </div>
    </div>
  );
}
