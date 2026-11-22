const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin O,0,1,I para evitar confusión

export function generateOrderCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}
