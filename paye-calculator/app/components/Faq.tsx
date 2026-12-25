export interface FaqItem {
  question: string;
  answer: string;
}

/** Visible questions plus matching structured data, so the two can't disagree. */
export default function Faq({ items }: { items: FaqItem[] }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  return (
    <section className="mt-12 max-w-3xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <h2 className="mb-3 text-2xl">Common questions</h2>
      {items.map(({ question, answer }) => (
        <details key={question} className="group border-b border-border">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden className="text-xl text-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
          </summary>
          <p className="pb-4 text-muted-foreground">{answer}</p>
        </details>
      ))}
    </section>
  );
}
