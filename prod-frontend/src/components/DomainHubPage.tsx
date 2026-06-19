import { Link } from "react-router-dom";
import SiteLayout from "./SiteLayout";

export type HubItem = {
  badge: string;
  description: string;
  path?: string;
  title: string;
  onClick?: () => void;
};

export default function DomainHubPage({ title, description, icon, items }: { title: string; description: string; icon: string; items: HubItem[] }) {
  return (
    <SiteLayout>
      <section className="hub-page" aria-labelledby="hub-page-title">
        <header>
          <div className="hub-title-row">
            <img src={icon} alt="" aria-hidden="true" />
            <h1 id="hub-page-title">{title}</h1>
          </div>
          <p>{description}</p>
        </header>
        <div className="hub-grid">
          {items.map((item, index) => item.path ? (
            <Link className="hub-card" key={`${item.path}-${index}`} to={item.path}>
              <span>{item.badge}</span><strong>{item.title}</strong><p>{item.description}</p>
            </Link>
          ) : (
            <button className="hub-card" type="button" key={item.title} onClick={item.onClick}>
              <span>{item.badge}</span><strong>{item.title}</strong><p>{item.description}</p>
            </button>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
