import { Link } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";

export default function PostCreatePage() {
  return (
    <SiteLayout>
      <section className="post-create-page" aria-labelledby="post-create-page-title">
        <header>
          <h1 id="post-create-page-title">새 게시글 작성</h1>
          <p>게시글 제목, 첨부 파일, 내용을 입력해 새 커뮤니티 글을 준비할 수 있습니다.</p>
        </header>

        <form className="post-create-form">
          <label>
            <span>게시글 제목</span>
            <input type="text" name="title" placeholder="제목을 입력하세요" />
          </label>
          <label>
            <span>파일 업로드</span>
            <input type="file" name="attachment" />
          </label>
          <label>
            <span>게시글 내용</span>
            <textarea name="content" placeholder="내용을 입력하세요" rows={10} maxLength={1000} />
          </label>
          <div className="post-create-actions">
            <button type="button">등록</button>
            <Link to="/posts">취소</Link>
          </div>
        </form>
      </section>
    </SiteLayout>
  );
}
