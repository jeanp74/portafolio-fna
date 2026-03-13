CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  frecuencia_consignacion VARCHAR(20) NOT NULL DEFAULT 'mensual'
    CHECK (frecuencia_consignacion IN ('semanal', 'quincenal', 'mensual')),
  valor_minimo_periodo NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS consignaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_consignacion VARCHAR(20) UNIQUE NOT NULL,
  valor NUMERIC(12, 2) NOT NULL CHECK (valor > 0),
  banco VARCHAR(120) NOT NULL,
  numero_comprobante VARCHAR(120) NOT NULL,
  pdf_saliente_nombre VARCHAR(255) NOT NULL,
  pdf_saliente_mime VARCHAR(100) NOT NULL,
  pdf_saliente_base64 TEXT NOT NULL,
  pdf_receptor_nombre VARCHAR(255) NOT NULL,
  pdf_receptor_mime VARCHAR(100) NOT NULL,
  pdf_receptor_base64 TEXT NOT NULL,
  usuario_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consignaciones_usuario_id ON consignaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_consignaciones_created_at ON consignaciones(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consignaciones_banco ON consignaciones(banco);
CREATE INDEX IF NOT EXISTS idx_consignaciones_numero ON consignaciones(numero_consignacion);
