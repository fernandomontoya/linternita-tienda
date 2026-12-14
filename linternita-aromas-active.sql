-- Agrega columna active a la tabla aromas (true = disponible, false = desactivado)
ALTER TABLE aromas ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
