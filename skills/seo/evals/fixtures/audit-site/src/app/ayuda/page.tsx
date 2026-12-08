const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "¿Hacen envíos a regiones?",
      acceptedAnswer: { "@type": "Answer", text: "Sí, a todo Chile." },
    },
  ],
};

export default function AyudaPage() {
  return (
    <main>
      <h1>Ayuda</h1>
      <h2>¿Hacen envíos a regiones?</h2>
      <p>Sí, a todo Chile.</p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
    </main>
  );
}
