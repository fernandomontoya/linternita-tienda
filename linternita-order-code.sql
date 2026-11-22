-- Agregar columna order_code
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_code text;

-- Generar códigos para pedidos existentes (6 caracteres alfanuméricos mayúsculas)
UPDATE orders
SET order_code = upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6))
WHERE order_code IS NULL;

-- Hacer único y obligatorio
ALTER TABLE orders ALTER COLUMN order_code SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS orders_order_code_unique ON orders(order_code);
