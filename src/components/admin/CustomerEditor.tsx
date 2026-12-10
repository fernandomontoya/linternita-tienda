"use client";

import { useState } from "react";
import { Pencil, X, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface CustomerData {
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  notes: string | null;
  payment_method: string;
}

interface Props {
  orderId: string;
  data: CustomerData;
}

const methodLabel: Record<string, string> = {
  mercadopago: "💳 MercadoPago",
  whatsapp: "💬 WhatsApp",
  pendiente: "— Pendiente",
};

export default function CustomerEditor({ orderId, data }: Props) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CustomerData>(data);

  const handleSave = async () => {
    setSaving(true);
    const supabase = createClient();
    await supabase.from("orders").update({
      customer_name: form.customer_name.trim(),
      customer_email: form.customer_email?.trim() || null,
      customer_phone: form.customer_phone?.trim() || null,
      customer_address: form.customer_address?.trim() || null,
      notes: form.notes?.trim() || null,
      payment_method: form.payment_method,
    }).eq("id", orderId);
    setSaving(false);
    setEditing(false);
  };

  const handleCancel = () => {
    setForm(data);
    setEditing(false);
  };

  const field = (label: string, key: keyof CustomerData, type = "text", fullWidth = false) => (
    <div className={fullWidth ? "col-span-2" : ""}>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      {editing ? (
        <input
          type={type}
          value={(form[key] as string) ?? ""}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/40 focus:border-[#C9A84C] transition-all"
          placeholder={label}
        />
      ) : (
        <p className="font-medium text-gray-800 text-sm">
          {(form[key] as string) || <span className="text-gray-300 font-normal">—</span>}
        </p>
      )}
    </div>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-gray-900">Datos del cliente</p>
        {!editing ? (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#C9A84C] transition-colors px-2 py-1 rounded-lg hover:bg-[#FBF4E8]">
            <Pencil size={12} /> Editar
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button onClick={handleCancel} disabled={saving}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1 rounded-lg hover:bg-gray-50">
              <X size={12} /> Cancelar
            </button>
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 text-xs font-semibold text-white bg-[#C9A84C] hover:bg-[#b8963e] transition-colors px-3 py-1.5 rounded-lg disabled:opacity-60">
              {saving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
              Guardar
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        {field("Nombre", "customer_name")}

        {/* Método de pago */}
        <div>
          <p className="text-xs text-gray-400 mb-0.5">Método de pago</p>
          {editing ? (
            <select
              value={form.payment_method}
              onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/40 focus:border-[#C9A84C] transition-all bg-white"
            >
              <option value="whatsapp">💬 WhatsApp</option>
              <option value="mercadopago">💳 MercadoPago</option>
              <option value="pendiente">— Pendiente</option>
            </select>
          ) : (
            <p className="font-medium text-gray-800">
              {methodLabel[form.payment_method] ?? form.payment_method}
            </p>
          )}
        </div>

        {field("Correo", "customer_email", "email")}
        {field("Teléfono", "customer_phone", "tel")}
        {field("Dirección de envío", "customer_address", "text", true)}
        {field("Notas internas", "notes", "text", true)}
      </div>
    </div>
  );
}
