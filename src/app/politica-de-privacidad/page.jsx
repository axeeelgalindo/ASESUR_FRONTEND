import contenido from "./contenido.json";

export const metadata = {
  title: "Política de Privacidad | Asesur APP",
  description: "Información sobre el tratamiento de datos personales en Asesur APP y los derechos de sus titulares.",
};

// Ruta pública, fuera del layout (protected) y del matcher de autenticación.
// El texto y los datos de contacto se mantienen en contenido.json.
export default function PoliticaDePrivacidadPage() {
  return (
    <main className="min-h-screen bg-white text-[#243247] px-5 pt-8 pb-14 min-[601px]:px-6 min-[601px]:pt-16 min-[601px]:pb-24 font-body text-base leading-[1.85] [overflow-wrap:anywhere] scheme-light print:p-0 print:text-[11pt]">
      <article className="max-w-[820px] mx-auto print:max-w-none [&_h1]:text-[#15273a] [&_h1]:text-[clamp(28px,4.5vw,40px)] [&_h1]:font-bold [&_h1]:leading-[1.2] [&_h1]:mt-3.5 [&_h1]:mb-5 [&_h2]:text-[#15273a] [&_h2]:text-[21px] min-[601px]:[&_h2]:text-[23px] [&_h2]:font-bold [&_h2]:leading-[1.4] [&_h2]:mt-10 [&_h2]:mb-[18px] [&_p]:mb-[18px] [&_a]:text-[#006492] [&_a]:underline [&_a]:underline-offset-3 print:[&_h2]:break-after-avoid print:[&_p]:[orphans:3] print:[&_p]:[widows:3]" aria-labelledby="privacy-title">
        <header className="mb-9">
          <p className="text-[#456075] text-[13px] font-bold tracking-[.16em]">ASESUR APP</p>
          <h1 id="privacy-title">Política de Privacidad de Asesur APP</h1>
          <dl className="mt-6 text-sm leading-relaxed [&_div]:flex [&_div]:flex-wrap [&_div]:gap-x-3 [&_div]:gap-y-1 [&_div]:my-1.5 [&_dt]:font-semibold [&_dd]:m-0">
            <div><dt>Aplicación</dt><dd>Asesur APP (com.asesur.app)</dd></div>
            <div><dt>Última actualización</dt><dd><time dateTime="2026-11-01">01-11-2026</time></dd></div>
          </dl>
        </header>
        <p>{contenido.intro}</p>
        {contenido.sections.map((section, index) => (
          <section key={section.title} aria-labelledby={`section-${index}`}>
            <h2 id={`section-${index}`}>{section.title}</h2>
            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <p key={paragraphIndex}>
                {paragraph.split(/(gbarria@asesoriasasesur\.com)/g).map((part, partIndex) =>
                  part === "gbarria@asesoriasasesur.com"
                    ? <a href={`mailto:${part}`} key={partIndex}>{part}</a>
                    : part
                )}
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
