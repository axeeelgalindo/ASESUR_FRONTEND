import Link from "next/link";
import SupportForm from "./SupportForm";

export const metadata = {
  title: "Soporte | Asesur APP",
  description: "Contacta al equipo de soporte de Asesur APP para resolver dudas de acceso, fotografías, captaciones e inspecciones.",
};

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-[#f4f7fb] text-[#16304a] scheme-light font-body px-5 min-[721px]:px-9 [&_a:focus-visible]:outline-3 [&_a:focus-visible]:outline-[#528ebd] [&_a:focus-visible]:outline-offset-4">
      <div className="max-w-[1180px] mx-auto [&_input]:min-w-0 [&_select]:min-w-0 [&_textarea]:min-w-0 [overflow-wrap:anywhere]">
        <header className="min-h-[76px] min-[721px]:min-h-[100px] flex items-center justify-between gap-6 border-b border-[#dce4ee] [&>a:last-child]:text-[13px] [&>a:last-child]:text-[#50657a]">
          <Link href="/soporte" className="font-headline text-[25px] font-extrabold tracking-[-.06em] text-[#123452] [&_span]:text-[11px] [&_span]:tracking-[.12em] [&_span]:text-[#52728d] [&_span]:ml-2" aria-label="Soporte de Asesur APP">ASESUR <span>APP</span></Link>
          <Link href="/politica-de-privacidad">Privacidad</Link>
        </header>
        <div className="grid min-w-0 grid-cols-1 gap-8 py-[35px] min-[721px]:grid-cols-[.82fr_1.18fr] min-[721px]:gap-9 min-[721px]:py-[68px] min-[1001px]:gap-[70px] items-start">
          <section className="min-[721px]:pt-3.5 [&_h1]:font-headline [&_h1]:text-[40px] min-[721px]:[&_h1]:text-[clamp(36px,4.3vw,54px)] [&_h1]:font-extrabold [&_h1]:tracking-[-.055em] [&_h1]:leading-[1.12] [&_h1]:mt-4 [&_h1]:mb-6 [&>p]:text-[15px] [&>p]:text-[#52687d] [&>p]:leading-[1.85] min-[721px]:[&>p]:max-w-[365px]" aria-labelledby="support-title">
            <span className="text-[11px] font-bold tracking-[.18em] text-[#41749c]">CENTRO DE AYUDA</span>
            <h1 id="support-title">Estamos para<br />ayudarte.</h1>
            <p>¿Tienes una duda o encontraste un problema en Asesur APP? Cuéntanos qué ocurrió y te responderemos por correo.</p>
            <div className="border-t border-[#dce4ee] pt-5 mt-[30px] [&_h2]:text-sm [&_h2]:font-bold [&_h2]:mb-[13px] [&_ul]:pl-[18px] [&_ul]:list-disc [&_ul]:text-[13px] [&_ul]:text-[#52687d] [&_ul]:leading-[1.85] [&_li]:pl-[3px] [&_li]:mb-1.5 [&_p]:text-xs [&_p]:text-[#52687d] [&_p]:leading-[1.7] [&_p]:mt-5">
              <h2>Para ayudarte mejor</h2>
              <ul><li>Indica en qué pantalla ocurrió el problema.</li><li>Describe los pasos que realizaste.</li><li>Si puedes, incluye el modelo de tu dispositivo y la versión de la app.</li></ul>
              <p>No incluyas contraseñas, códigos de acceso ni datos personales de clientes.</p>
            </div>
          </section>
          <section className="bg-white border border-[#e0e7ef] rounded-2xl min-[721px]:rounded-[22px] p-6 min-[1001px]:p-[34px] shadow-[0_12px_35px_#18345107] [&>h2]:font-headline [&>h2]:text-[23px] [&>h2]:font-extrabold [&>h2]:tracking-[-.035em] [&>h2]:mb-2 [&>p]:text-xs [&>p]:text-[#60748a] [&>p]:mb-7" aria-labelledby="form-title">
            <h2 id="form-title">Envíanos tu consulta</h2>
            <p>No necesitas iniciar sesión para contactarnos.</p>
            <SupportForm />
          </section>
        </div>
        <footer className="flex flex-wrap justify-between gap-5 border-t border-[#dce4ee] pt-6 pb-[30px] text-[10px] min-[721px]:text-[11px] text-[#61778a] [&_a]:text-[#235d88] [&_a]:underline-offset-3"><span>Asesur APP · Soporte técnico</span><Link href="/politica-de-privacidad">Política de privacidad</Link></footer>
      </div>
    </main>
  );
}
