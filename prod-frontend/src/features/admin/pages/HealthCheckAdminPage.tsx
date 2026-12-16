import { useMemo, useState } from "react";
import apiGatewayIcon from "../../../asset/icon/admin/api-gateway.svg";
import cognitoIcon from "../../../asset/icon/admin/cognito.svg";
import dynamoDbIcon from "../../../asset/icon/admin/dynamodb.svg";
import lambdaIcon from "../../../asset/icon/admin/lambda.svg";
import s3Icon from "../../../asset/icon/admin/s3.svg";
import SiteLayout from "../../../components/SiteLayout";
import { requestDomainHealthCheck, type DomainHealthCheckResponse, type DomainHealthService } from "../api/healthCheck";

type Service = DomainHealthService;
type CheckState = { response?: DomainHealthCheckResponse; duration?: number; error?: string; checkedAt?: string; isChecking: boolean };
const apiHealthChecks: { service: Service; label: string; path: string }[] = [
  { service: "product", label: "Product API", path: "GET /v1/products/health" },
  { service: "user", label: "User API", path: "GET /v1/users/health" },
  { service: "order", label: "Order API", path: "GET /v1/orders/health" },
  { service: "promotion", label: "Promotion API", path: "GET /v1/promotion/health" },
  { service: "emoji", label: "Emoji API", path: "GET /v1/emojis/health" },
  { service: "meme-emoji", label: "MemeEmoji API", path: "GET /v1/meme-emojis/health" },
  { service: "commerce-catalog", label: "Commerce Catalog API", path: "GET /v1/commerce-catalogs/health" },
  { service: "cart", label: "Cart API", path: "GET /v1/carts/health" },
];

const services = [
  { label: "API Gateway", icon: apiGatewayIcon },
  { label: "Lambda", icon: lambdaIcon },
  { label: "DynamoDB", icon: dynamoDbIcon },
  { label: "S3", icon: s3Icon },
  { label: "Cognito", icon: cognitoIcon },
];

export default function HealthCheckAdminPage() {
  const [checks, setChecks] = useState<Record<Service, CheckState>>(
      { product: { isChecking: false },
        user: { isChecking: false },
        order: { isChecking: false },
        promotion: { isChecking: false },
        emoji: { isChecking : false },
        "meme-emoji": { isChecking : false },
        "commerce-catalog": { isChecking: false },
        cart: { isChecking: false },
      });

  const checkService = async (service: Service) => {
    setChecks((current) => ({ ...current, [service]: { ...current[service], error: undefined, isChecking: true } }));
    const startedAt = performance.now();
    try {
      const response = await requestDomainHealthCheck(service);
      setChecks((current) => ({ ...current, [service]: { response, duration: Math.round(performance.now() - startedAt), checkedAt: new Date().toISOString(), isChecking: false } }));
    } catch {
      setChecks((current) => ({ ...current, [service]: { error: "점검 요청에 실패했습니다.", checkedAt: new Date().toISOString(), isChecking: false } }));
    }
  };

  const runAllChecks = async () => {
    await Promise.all(apiHealthChecks.map(({ service }) => checkService(service)));
  };

  const checkedServices = Object.values(checks).filter((check) => check.checkedAt);
  const healthyServices = checkedServices.filter((check) => check.response?.status.toLowerCase() === "ok");
  const overallStatus = checkedServices.length === 0 ? "점검 대기" : healthyServices.length === checkedServices.length ? "정상" : "확인 필요";
  const lastCheckedAt = checkedServices.map((check) => check.checkedAt!).sort().at(-1);
  const averageDuration = healthyServices.length ? Math.round(healthyServices.reduce((total, check) => total + (check.duration ?? 0), 0) / healthyServices.length) : null;
  const endpointStatus = useMemo(
      () => healthyServices.length === apiHealthChecks.length ? "정상" : checkedServices.length
          ? "확인 필요" : "미점검", [checkedServices.length, healthyServices.length]);

  return (
    <SiteLayout>
      <main className="health-check-page">
        <header className="health-check-hero">
          <span>HEALTH CHECK</span><h1>서비스 상태</h1><p>주요 서비스와 인프라 상태를 확인할 수 있습니다.</p>
        </header>
        <section className="health-overview" aria-label="서비스 상태 요약">
          <div className="health-service-grid">
            {services.map((service) => <article className="health-service-card" key={service.label}><span><img src={service.icon} alt="" aria-hidden="true" /></span><strong>{service.label}</strong><small className={checkedServices.length ? "is-ready" : ""}><i />{checkedServices.length ? "점검 완료" : "점검 대기"}</small></article>)}
          </div>
          <aside className="health-summary-card">
            <h2>전체 상태</h2>
            <strong className={`health-status is-${overallStatus === "정상" ? "healthy" : "pending"}`}>
              <i />{overallStatus}</strong>
            <dl>
              <div>
                <dt>마지막 점검 시간</dt><dd>{lastCheckedAt ? formatDate(lastCheckedAt) : "-"}</dd>
              </div>
              <div><dt>평균 응답 시간</dt><dd>{averageDuration === null ? "-" : `${averageDuration}ms`}</dd></div>
              <div><dt>정상 API</dt><dd>{healthyServices.length} / {apiHealthChecks.length}</dd></div>
            </dl></aside>
        </section>
        <section className="health-detail-panel">
          <header><h2>상세 점검 결과</h2><button type="button" onClick={() => void runAllChecks()} disabled={Object.values(checks).some((check) => check.isChecking)}>{Object.values(checks).some((check) => check.isChecking) ? "점검 중..." : "새로고침"}</button></header>
          <div className="health-detail-table" role="table" aria-label="상세 점검 결과"><div role="row" className="health-table-head"><span>점검 항목</span><span>상태</span><span>응답 시간</span><span>설명</span><span>마지막 점검 시간</span></div><HealthResultRow label="엔드포인트 상태" status={endpointStatus} duration={averageDuration} description="Product, User, Order, Promotion 헬스체크 엔드포인트 응답 상태입니다." checkedAt={lastCheckedAt} /><HealthResultRow label="데이터베이스 연결" status="미점검" description="DynamoDB 전용 헬스체크 API가 연결되면 점검합니다." /><HealthResultRow label="인증 서비스" status="미점검" description="Cognito 전용 헬스체크 API가 연결되면 점검합니다." /><HealthResultRow label="파일 업로드 서비스" status="미점검" description="S3 전용 헬스체크 API가 연결되면 점검합니다." /></div>
        </section>
        <section className="health-api-panel">
          <header><div><span>API HEALTH CHECK</span><h2>API별 점검</h2><p>도메인별 헬스체크 엔드포인트를 직접 호출합니다.</p></div><button type="button" onClick={() => void runAllChecks()} disabled={Object.values(checks).some((check) => check.isChecking)}>전체 점검</button></header>
          <div className="health-api-grid">{apiHealthChecks.map((api) => <ApiCheckCard key={api.service} {...api} check={checks[api.service]} onCheck={() => void checkService(api.service)} />)}</div>
        </section>
      </main>
    </SiteLayout>
  );
}

function HealthResultRow({ label, status, duration, description, checkedAt }: { label: string; status: string; duration?: number | null; description: string; checkedAt?: string }) {
  return <div className="health-table-row" role="row"><strong>{label}</strong><span className={`health-row-status is-${status === "정상" ? "healthy" : "pending"}`}><i />{status}</span><span>{duration === undefined || duration === null ? "-" : `${duration}ms`}</span><span>{description}</span><time>{checkedAt ? formatDate(checkedAt) : "-"}</time></div>;
}

function ApiCheckCard({ service, label, path, check, onCheck }: { service: Service; label: string; path: string; check: CheckState; onCheck: () => void }) {
  const isHealthy = check.response?.status.toLowerCase() === "ok";
  return <article className="health-api-card"><div><span>{service.toUpperCase()}</span><h3>{label}</h3><code>{path}</code></div><strong className={isHealthy ? "is-healthy" : check.error ? "is-error" : ""}>{isHealthy ? "정상" : check.error ? "실패" : "미점검"}</strong><dl><div><dt>환경</dt><dd>{check.response?.env ?? "-"}</dd></div><div><dt>응답 시간</dt><dd>{check.duration === undefined ? "-" : `${check.duration}ms`}</dd></div><div><dt>점검 시간</dt><dd>{check.checkedAt ? formatDate(check.checkedAt) : "-"}</dd></div></dl>{check.error ? <p role="alert">{check.error}</p> : null}<button type="button" onClick={onCheck} disabled={check.isChecking}>{check.isChecking ? "점검 중..." : "점검하기"}</button></article>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ko-KR", { hour12: false });
}
