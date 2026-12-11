"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { SUPPORT_EMAIL, SUPPORT_PLATFORMS, SUPPORT_TOPICS } from "@/lib/supportConfig.mjs";

export default function SupportForm() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [messageLength, setMessageLength] = useState(0);
  const requestId = useRef(null);
  const submitting = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    submitting.current = true;
    setStatus("sending");
    setError("");
    try {
      const fields = new FormData(form);
      requestId.current ||= crypto.randomUUID();
      const response = await fetch("/api/soporte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.get("name"), email: fields.get("email"), topic: fields.get("topic"),
          platform: fields.get("platform"), message: fields.get("message"), website: fields.get("website"),
          consent: fields.get("consent") === "on", requestId: requestId.current,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.message || "No pudimos enviar tu solicitud. Inténtalo más tarde o utiliza el correo de soporte.");
      form.reset();
      requestId.current = null;
      setMessageLength(0);
      setStatus("sent");
    } catch (err) {
      setError(err instanceof TypeError ? "No pudimos conectar. Revisa tu conexión y vuelve a intentarlo; tus datos siguen en el formulario." : err.message);
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  return (
    <form className="" onSubmit={handleSubmit} onChange={() => {
      requestId.current = null;
      if (status !== "sending") { setStatus("idle"); setError(""); }
    }}>
      <fieldset disabled={status === "sending"} className="border-0 p-0 m-0 min-w-0 disabled:opacity-70 [&:disabled_button]:cursor-wait">
        <div className="grid grid-cols-1 min-[1001px]:grid-cols-2 min-[1001px]:gap-4">
          <div className="flex flex-col mb-[21px] min-w-0 [&_label]:text-[#253c53] [&_label]:text-xs [&_label]:font-semibold [&_label]:mb-[9px] [&_label_span]:text-[#55738e] [&_input]:w-full [&_select]:w-full [&_textarea]:w-full [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_input]:text-[13px] [&_select]:text-[13px] [&_textarea]:text-[13px] [&_input]:text-[#203b55] [&_select]:text-[#203b55] [&_textarea]:text-[#203b55] [&_input]:bg-[#fafcfe] [&_select]:bg-[#fafcfe] [&_textarea]:bg-[#fafcfe] [&_input]:border [&_select]:border [&_textarea]:border [&_input]:border-[#cedae6] [&_select]:border-[#cedae6] [&_textarea]:border-[#cedae6] [&_input]:rounded-[9px] [&_select]:rounded-[9px] [&_textarea]:rounded-[9px] [&_input]:p-3 [&_select]:p-3 [&_textarea]:p-3 [&_textarea]:resize-y [&_textarea]:min-h-[145px] [&_select]:min-h-[46px] [&_input::placeholder]:text-[#75899b] [&_textarea::placeholder]:text-[#75899b] [&_input:focus]:outline-2 [&_select:focus]:outline-2 [&_textarea:focus]:outline-2 [&_input:focus]:outline-[#548ab5] [&_select:focus]:outline-[#548ab5] [&_textarea:focus]:outline-[#548ab5] [&_input:focus]:outline-offset-2 [&_select:focus]:outline-offset-2 [&_textarea:focus]:outline-offset-2"><label htmlFor="support-name">Tu nombre <span aria-hidden="true">*</span></label><input id="support-name" name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Nombre y apellido" /></div>
          <div className="flex flex-col mb-[21px] min-w-0 [&_label]:text-[#253c53] [&_label]:text-xs [&_label]:font-semibold [&_label]:mb-[9px] [&_label_span]:text-[#55738e] [&_input]:w-full [&_select]:w-full [&_textarea]:w-full [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_input]:text-[13px] [&_select]:text-[13px] [&_textarea]:text-[13px] [&_input]:text-[#203b55] [&_select]:text-[#203b55] [&_textarea]:text-[#203b55] [&_input]:bg-[#fafcfe] [&_select]:bg-[#fafcfe] [&_textarea]:bg-[#fafcfe] [&_input]:border [&_select]:border [&_textarea]:border [&_input]:border-[#cedae6] [&_select]:border-[#cedae6] [&_textarea]:border-[#cedae6] [&_input]:rounded-[9px] [&_select]:rounded-[9px] [&_textarea]:rounded-[9px] [&_input]:p-3 [&_select]:p-3 [&_textarea]:p-3 [&_textarea]:resize-y [&_textarea]:min-h-[145px] [&_select]:min-h-[46px] [&_input::placeholder]:text-[#75899b] [&_textarea::placeholder]:text-[#75899b] [&_input:focus]:outline-2 [&_select:focus]:outline-2 [&_textarea:focus]:outline-2 [&_input:focus]:outline-[#548ab5] [&_select:focus]:outline-[#548ab5] [&_textarea:focus]:outline-[#548ab5] [&_input:focus]:outline-offset-2 [&_select:focus]:outline-offset-2 [&_textarea:focus]:outline-offset-2"><label htmlFor="support-email">Correo electrónico <span aria-hidden="true">*</span></label><input id="support-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="tu@correo.com" /></div>
        </div>
        <div className="grid grid-cols-1 min-[1001px]:grid-cols-2 min-[1001px]:gap-4">
          <div className="flex flex-col mb-[21px] min-w-0 [&_label]:text-[#253c53] [&_label]:text-xs [&_label]:font-semibold [&_label]:mb-[9px] [&_label_span]:text-[#55738e] [&_input]:w-full [&_select]:w-full [&_textarea]:w-full [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_input]:text-[13px] [&_select]:text-[13px] [&_textarea]:text-[13px] [&_input]:text-[#203b55] [&_select]:text-[#203b55] [&_textarea]:text-[#203b55] [&_input]:bg-[#fafcfe] [&_select]:bg-[#fafcfe] [&_textarea]:bg-[#fafcfe] [&_input]:border [&_select]:border [&_textarea]:border [&_input]:border-[#cedae6] [&_select]:border-[#cedae6] [&_textarea]:border-[#cedae6] [&_input]:rounded-[9px] [&_select]:rounded-[9px] [&_textarea]:rounded-[9px] [&_input]:p-3 [&_select]:p-3 [&_textarea]:p-3 [&_textarea]:resize-y [&_textarea]:min-h-[145px] [&_select]:min-h-[46px] [&_input::placeholder]:text-[#75899b] [&_textarea::placeholder]:text-[#75899b] [&_input:focus]:outline-2 [&_select:focus]:outline-2 [&_textarea:focus]:outline-2 [&_input:focus]:outline-[#548ab5] [&_select:focus]:outline-[#548ab5] [&_textarea:focus]:outline-[#548ab5] [&_input:focus]:outline-offset-2 [&_select:focus]:outline-offset-2 [&_textarea:focus]:outline-offset-2"><label htmlFor="support-topic">Motivo de contacto <span aria-hidden="true">*</span></label><select id="support-topic" name="topic" required defaultValue=""><option value="" disabled>Selecciona un motivo</option>{SUPPORT_TOPICS.map(topic => <option key={topic}>{topic}</option>)}</select></div>
          <div className="flex flex-col mb-[21px] min-w-0 [&_label]:text-[#253c53] [&_label]:text-xs [&_label]:font-semibold [&_label]:mb-[9px] [&_label_span]:text-[#55738e] [&_input]:w-full [&_select]:w-full [&_textarea]:w-full [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_input]:text-[13px] [&_select]:text-[13px] [&_textarea]:text-[13px] [&_input]:text-[#203b55] [&_select]:text-[#203b55] [&_textarea]:text-[#203b55] [&_input]:bg-[#fafcfe] [&_select]:bg-[#fafcfe] [&_textarea]:bg-[#fafcfe] [&_input]:border [&_select]:border [&_textarea]:border [&_input]:border-[#cedae6] [&_select]:border-[#cedae6] [&_textarea]:border-[#cedae6] [&_input]:rounded-[9px] [&_select]:rounded-[9px] [&_textarea]:rounded-[9px] [&_input]:p-3 [&_select]:p-3 [&_textarea]:p-3 [&_textarea]:resize-y [&_textarea]:min-h-[145px] [&_select]:min-h-[46px] [&_input::placeholder]:text-[#75899b] [&_textarea::placeholder]:text-[#75899b] [&_input:focus]:outline-2 [&_select:focus]:outline-2 [&_textarea:focus]:outline-2 [&_input:focus]:outline-[#548ab5] [&_select:focus]:outline-[#548ab5] [&_textarea:focus]:outline-[#548ab5] [&_input:focus]:outline-offset-2 [&_select:focus]:outline-offset-2 [&_textarea:focus]:outline-offset-2"><label htmlFor="support-platform">¿Dónde ocurre? <span aria-hidden="true">*</span></label><select id="support-platform" name="platform" required defaultValue=""><option value="" disabled>Selecciona una plataforma</option>{SUPPORT_PLATFORMS.map(platform => <option key={platform}>{platform}</option>)}</select></div>
        </div>
        <div className="flex flex-col mb-[21px] min-w-0 [&_label]:text-[#253c53] [&_label]:text-xs [&_label]:font-semibold [&_label]:mb-[9px] [&_label_span]:text-[#55738e] [&_input]:w-full [&_select]:w-full [&_textarea]:w-full [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [&_input]:text-[13px] [&_select]:text-[13px] [&_textarea]:text-[13px] [&_input]:text-[#203b55] [&_select]:text-[#203b55] [&_textarea]:text-[#203b55] [&_input]:bg-[#fafcfe] [&_select]:bg-[#fafcfe] [&_textarea]:bg-[#fafcfe] [&_input]:border [&_select]:border [&_textarea]:border [&_input]:border-[#cedae6] [&_select]:border-[#cedae6] [&_textarea]:border-[#cedae6] [&_input]:rounded-[9px] [&_select]:rounded-[9px] [&_textarea]:rounded-[9px] [&_input]:p-3 [&_select]:p-3 [&_textarea]:p-3 [&_textarea]:resize-y [&_textarea]:min-h-[145px] [&_select]:min-h-[46px] [&_input::placeholder]:text-[#75899b] [&_textarea::placeholder]:text-[#75899b] [&_input:focus]:outline-2 [&_select:focus]:outline-2 [&_textarea:focus]:outline-2 [&_input:focus]:outline-[#548ab5] [&_select:focus]:outline-[#548ab5] [&_textarea:focus]:outline-[#548ab5] [&_input:focus]:outline-offset-2 [&_select:focus]:outline-offset-2 [&_textarea:focus]:outline-offset-2"><label htmlFor="support-message">¿Cómo podemos ayudarte? <span aria-hidden="true">*</span></label><textarea id="support-message" name="message" required minLength={20} maxLength={4000} rows={6} placeholder="Describe lo que ocurrió y qué estabas intentando hacer…" aria-describedby="support-message-help" onChange={event => setMessageLength(event.target.value.length)} /><div className="flex flex-wrap justify-between gap-3.5 text-[10px] leading-relaxed text-[#61778a] mt-2 [&_span:last-child]:whitespace-nowrap" id="support-message-help"><span>Mínimo 20 caracteres. No incluyas información sensible.</span><span>{messageLength}/4000</span></div></div>
        <div className="absolute -left-[10000px] size-px overflow-hidden" aria-hidden="true"><label htmlFor="support-website">Sitio web</label><input id="support-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <label className="flex items-start gap-2.5 text-[11px] text-[#52687d] leading-[1.7] mb-[22px] cursor-pointer [&_input]:mt-[3px] [&_input]:size-4 [&_input]:shrink-0 [&_input]:accent-[#174d78] [&_a]:text-[#235d88] [&_a]:underline-offset-3"><input name="consent" type="checkbox" required /><span>He leído la <Link href="/politica-de-privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</Link> y autorizo el uso de estos datos para atender mi consulta.</span></label>
        <button className="flex items-center justify-center gap-3 w-full bg-[#154a74] text-white border-0 rounded-[9px] min-h-12 text-[13px] font-semibold cursor-pointer hover:bg-[#103b5e] focus-visible:outline-3 focus-visible:outline-[#528ebd] focus-visible:outline-offset-4 [&_span]:text-xl [&_span]:font-normal" type="submit">{status === "sending" ? "Enviando consulta…" : "Enviar consulta"}<span aria-hidden="true">↗</span></button>
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        {status === "sent" && <div className="mt-[18px] p-3.5 rounded-[9px] text-xs leading-[1.7] bg-[#edf8f2] text-[#206342] border border-[#bbdfcc] [&_strong]:block [&_span]:block" role="status"><strong>Tu consulta fue enviada.</strong><span>Te responderemos al correo que indicaste.</span></div>}
        {status === "error" && <div className="mt-[18px] p-3.5 rounded-[9px] text-xs leading-[1.7] bg-[#fff4f1] text-[#923a27] border border-[#f0ccbf] [&_a]:underline [&_a]:text-inherit" role="alert">{error} <a href={`mailto:${SUPPORT_EMAIL}`}>Escribir por correo</a></div>}
      </div>
      <p className="text-[#61778a] text-[10px] leading-[1.7] mt-3.5">Los campos con * son obligatorios. No solicitamos contraseñas ni códigos de verificación.</p>
    </form>
  );
}
