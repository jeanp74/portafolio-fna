ALTER TABLE consignaciones
  ALTER COLUMN pdf_saliente_nombre DROP NOT NULL,
  ALTER COLUMN pdf_saliente_mime DROP NOT NULL,
  ALTER COLUMN pdf_saliente_base64 DROP NOT NULL,
  ALTER COLUMN pdf_receptor_nombre DROP NOT NULL,
  ALTER COLUMN pdf_receptor_mime DROP NOT NULL,
  ALTER COLUMN pdf_receptor_base64 DROP NOT NULL;
