interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders server-injected Schema.org JSON-LD while escaping script-breaking angle brackets.
 */
export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson }} />;
}
