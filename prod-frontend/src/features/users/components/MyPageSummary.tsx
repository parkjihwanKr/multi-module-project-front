import { Link } from "react-router-dom";
import { myPageSummaryItems } from "../constants/myPage";

type MyPageSummaryProps = {
  values?: readonly [number, number, number, number, number];
};

export default function MyPageSummary({ values }: MyPageSummaryProps) {
  return (
    <div className="my-page-summary">
      {myPageSummaryItems.map((item, index) => (
        <article key={item.label}>
          <div className="my-page-summary-icon">
            <img src={item.icon} alt="" />
          </div>
          <div>
            <span>{item.label}</span>
            <strong>{values?.[index] ?? item.value}</strong>
          </div>
          <Link to={item.path}>
            {item.linkLabel} <span aria-hidden="true">&gt;</span>
          </Link>
        </article>
      ))}
    </div>
  );
}
