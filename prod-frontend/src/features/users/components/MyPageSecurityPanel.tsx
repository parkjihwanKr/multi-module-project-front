import { myPageSecurityItems } from "../constants/myPage";

export default function MyPageSecurityPanel() {
  return (
    <section className="my-page-panel my-page-security">
      <h2>계정 및 보안</h2>
      {myPageSecurityItems.map((item) => (
        <button type="button" key={item.title}>
          <img src={item.icon} alt="" />
          <span>
            <strong>{item.title}</strong>
            <small>{item.description}</small>
          </span>
          {item.badge ? <em>{item.badge}</em> : null}
          <b aria-hidden="true">&gt;</b>
        </button>
      ))}
    </section>
  );
}
