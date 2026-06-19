import { Link } from "react-router-dom";
import { myPageSummaryItems } from "../constants/myPage";

export default function MyPageSummary() {
  return (
    <div className="my-page-summary">
      {myPageSummaryItems.map((item) => (
        <article key={item.label}>
          <div className="my-page-summary-icon">
            <img src={item.icon} alt="" />
          </div>
          <div>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
          <Link to={item.path}>
            {item.linkLabel} <span aria-hidden="true">&gt;</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
