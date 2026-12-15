import { shop } from "@/lib/db";
import { Heading } from "@/components/ui/shared";
export default async function About() {
  const { content, settings } = await shop();
  return (
    <>
      <Heading title="Tentang Kami" />
      <article className="stack max-w-2xl text-base">
        <h2>{settings.name}</h2>
        <p className="whitespace-pre-line">{content.about}</p>
        <strong>{settings.tagline}</strong>
        <p>
          {settings.address} · {settings.email}
        </p>
      </article>
    </>
  );
}
