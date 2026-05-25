import SiteLayout from "../../../components/SiteLayout";

type MenuLinkedPageProps = {
  title: string;
  description: string;
  isNotImplemented?: boolean;
};

export default function MenuLinkedPage({ title, description, isNotImplemented = false }: MenuLinkedPageProps) {
  return (
    <SiteLayout>
      <section className={`linked-page${isNotImplemented ? " linked-page-error" : ""}`} aria-labelledby="linked-title">
        <h1 id="linked-title">{title}</h1>
        <p>{description}</p>
      </section>
    </SiteLayout>
  );
}
