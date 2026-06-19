import { useNavigate } from "react-router-dom";
import NotImplementedModal from "../../../components/NotImplementedModal";
import SiteLayout from "../../../components/SiteLayout";

export default function AdminBlockedPage() {
  const navigate = useNavigate();

  return (
    <SiteLayout>
      <NotImplementedModal
        title="관리자 페이지"
        description="관리자 기능은 아직 준비 중입니다. 페이지 파일은 유지하되 현재는 접근을 막아두었습니다."
        onClose={() => navigate("/")}
      />
    </SiteLayout>
  );
}
