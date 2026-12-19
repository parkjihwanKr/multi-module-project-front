<img width="1163" height="2540" alt="memeowhub com_checkout_productId=eb5287f9-5617-4a01-ac1f-131f2165cc0d targetType=EMOJI quantity=1 (1)" src="https://github.com/user-attachments/assets/14d0191b-4653-442c-b3d4-42b071451a8c" />## Memeowhub Frontend

```text 
사전 요구사항

Node.js: package.json 기준 Vite 7 호환 LTS 버전(실제 레포 engines 값으로 확인 후 기재)

패키지 매니저: 저장소 lockfile 기준 선택 (npm / pnpm / yarn)

백엔드 연동: 세션 쿠키(credentials: include) 및 API Gateway 엔드포인트(미연동 시 모의/로컬 프록시 구성 필요)
```

1. **시작하기**

   - **사전 요구사항**
     - Node.js: `package.json` 기준 Vite 7 호환 LTS 버전(`engines` 확인 후 기재)
     - 패키지 매니저: 저장소 lockfile 기준 선택 (`npm` / `pnpm` / `yarn`)
     - 백엔드 연동: 세션 쿠키(`credentials: include`) 및 API Gateway 엔드포인트

   - **설치 및 실행**

     ```bash
     git clone https://github.com/parkjihwanKr/multi-module-project-front.git
     cd multi-module-project-front
     npm install
     cp .env.example .env
     npm run dev
     ```

   - **빌드 및 검증**

     ```bash
     npm run build
     ```

   - **환경 변수 및 연동 범위**
     - 환경 변수: API Base URL, Cognito/Kakao OIDC 리다이렉트 설정은 `.env.example` 기준으로 관리하고 시크릿은 제외합니다.
     - 실연동 vs 모의(Mock): Toss Payments, SweetTracker, AI 추천·고객센터, Google Ads의 로컬 실호출 여부 또는 모의·비활성화 상태를 명시합니다.
     - 경로 및 구조: `src/features`, `src/common` 등 실제 루트 기준 디렉토리 구조와 문서 내 코드 링크를 일치시킵니다.

   - **해당 상품들은 실제 상품들이 아니며, 모의 결제로 진행이 되기에 결제 되지 않습니다.**
   
2. **한 줄 설명**

    MemeowHub는 고양이 울음 소리 +  다양한 상품들이 존재하는 곳로 실물 상품과 이모지, 맞춤 이모지 제작을 의뢰하여, 게시글과 댓글 안에서 콘텐츠를 공유할 수 있는 플랫폼입니다.

3. **상세 내용**
    - 모든 사용자 공통 사항
        1. 메인 페이지에서 상품, 이모지, 밈모지 및 진행 중인 프로모션을 확인할 수 있습니다.
        2. 상품명, 유형, 카테고리, 태그 등에 따른 상품 검색 및 추천 결과를 확인할 수 있습니다.
        3. 상품 상세에서 이미지, 가격, 판매 조건, 선택 가능한 옵션을 확인할 수 있습니다.
        4. 카카오 소셜 로그인을 통해 서비스에 로그인할 수 있습니다.
        5. AI 고객센터를 통해 이용 방법을 질문하거나 상품 추천을 받을 수 있습니다.

    - 구매자 및 일반 회원
        1. 상품을 장바구니에 담고 옵션과 수량을 선택해 주문 및 모의 결제를 진행할 수 있습니다.
        2. 주문 내역과 진행 상태를 조회하고, 주문 상태에 따른 취소·환불 기능을 이용할 수 있습니다.
        3. 타임세일 상품의 주문을 접수하고 주문 준비가 완료된 뒤 결제를 진행할 수 있습니다.
        4. 구매한 디지털 아이템의 이용 권한을 확인할 수 있습니다.
        5. 밈모지 제작을 의뢰하고 초안 검토, 수정 요청, 최종 결과 승인 및 진행 상태 확인을 할 수 있습니다.
        6. 게시글, 댓글 및 반응을 통해 콘텐츠를 공유하고 개인 알림을 확인할 수 있습니다.
        7. 마이페이지에서 프로필을 수정하고 판매자 권한을 신청할 수 있습니다.

    - 판매자
        1. 상품 또는 이모지의 초안을 등록하고 이미지 및 관련 증빙 파일을 제출할 수 있습니다.
        2. 등록한 상품을 조회·수정하고 심사 결과를 확인할 수 있습니다.
        3. 판매 상품의 주문 내역과 진행 상태를 조회할 수 있습니다.
        4. 프로모션 신청, 타임세일 등록 및 심사에 필요한 자료를 제출할 수 있습니다.
        5. 정산 정책을 확인하고 자신의 판매 정산 내역을 조회할 수 있습니다.

    - 일러스트레이터
        1. 이모지 생성 또는 이모지를 의뢰 받아 제작할 수 있습니다.
        2. 밈모지 이미지 초안을 의뢰 받아 제작할 수 있습니다.
        3. 프로모션 메인 베너 이미지를 의뢰 받아 제작할 수 있습니다.
           
    - 관리자
        1. 판매자 신청, 유저 권한 변경을 정책에 맞게 부여가 가능합니다.
        2. 상품/이모지/밈모지 판매 신청을 정책에 맞게 승인/반려할 수 있습니다.
        3. 프로모션 신청 초안, 최종 제출 이미지를 검토할 수 있습니다.
        4. 공지 알림을 발송하고 모든 판매자 정산 내역을 조회할 수 있습니다.
        5. 역할별 화면 및 메뉴 접근 제어를 통해 담당 업무에 필요한 기능을 이용할 수 있습니다.
        6. 헬스체크 페이지를 통해 API 점검이 제대로 작동하는지 확인 가능합니다.
        
4. **기대 효과**

    - **다각화된 플랫폼 수익 구조 확보**
        - **거래 중개 수익 (9:1 정산)** — 상품·이모지·밈모지 판매 매출을 등록자 9, 플랫폼 1의 비율로 배분해 거래량에 비례한 기본 수익을 확보할 수 있습니다.
        - **맞춤 제작 의뢰 수익 (9:1 정산)** — 밈모지 제작 의뢰 수익을 일러스트레이터 9, 플랫폼 1의 비율로 배분해 창작 생태계와 플랫폼 수익을 함께 유지할 수 있습니다.
        - **광고 수익** — 메인 페이지 양측과 하단에 Google Ads 영역을 배치해 구매로 이어지지 않는 방문 트래픽에서도 추가 수익을 기대할 수 있습니다.

    - **노출 상품화 및 마케팅 효율 강화**
        - **타임세일** — 메인 배너에 노출하고 행사 기간에 할인 가격을 적용해 단기 구매 전환을 유도합니다.
        - **메인 배너** — 할인 없이 메인 페이지 배너에 상품을 노출해 브랜드와 상품의 인지도를 높입니다.
        - **서치 부스트** — 연관 상품을 검색 결과 상단 5개 영역에 우선 노출해 검색 유입을 강화합니다.
        - **카테고리 부스트** — 통합 상품 목록의 상단 5개 영역에 상품을 진열해 탐색 단계의 노출을 강화합니다.

    - **법적 고지 준수 및 정산 신뢰성 확보**
        - **프로모션 고지** — 프로모션이 적용된 영역에 관련 고지 문구인 ‘프로모션’을 표시해 유료·우선 노출의 투명성을 높이고 법적 리스크를 줄일 수 있습니다.
        - **일관된 정산 기준** — 판매와 제작 의뢰에 동일한 9:1 정산 기준을 적용해 참여자의 수익 배분 예측 가능성을 높일 수 있습니다.

    - **플랫폼 확장 및 운영 효율성**
        - **공통 기능 재사용** — 인증, 응답 처리, 파일 업로드 구조를 재사용해 프로모션·정산·신규 상품군 화면을 효율적으로 확장할 수 있습니다.
        - **독립적인 배포 구조** — AWS 정적 웹 배포와 서버리스 API를 분리해 이벤트 트래픽이 집중되는 상황에서도 프론트엔드와 백엔드의 배포 결합 부담을 줄일 수 있습니다.

5. **서비스 아키텍처**
    
    <!-- 이미지 첨부: 서비스 아키텍처 -->
    <img width="1754" height="897" alt="memeowhub_main_architecture" src="https://github.com/user-attachments/assets/938f31ba-a0d6-4e8a-8fcc-8ac1cb42ab04" />

    - 프론트엔드: React 19, TypeScript 5.8, Vite 7, React Router 7, React Context, Fetch API
    - 인증: Amazon Cognito, Kakao OIDC, API Gateway Lambda Authorizer, 서버 세션 쿠키
    - 백엔드: Java 17 및 Gradle 멀티모듈, API Gateway, AWS Lambda, DynamoDB, SQS FIFO, EventBridge Scheduler
    - 파일 및 웹 배포: Amazon S3, CloudFront(OAC), Route 53, ACM, GitHub Actions(OIDC)
    - 외부 서비스: Toss Payments, SweetTracker, Amazon Bedrock Knowledge Bases, Amazon S3 Vectors
    - 관련 프로젝트: [백엔드 GitHub 저장소](https://github.com/parkjihwanKr/multi-module-project) · [프로젝트 포트폴리오](https://app.notion.com/p/MemeowHub-423793fd0cc8801ba826c53454c3a374?source=copy_link)

6. **UI/UX**

    <details>
    <summary>로그인 / 마이페이지</summary>

    **소셜 로그인**

    <!-- 이미지 첨부: 로그인 페이지 -->
    <img width="1163" height="1494" alt="memeowhub_login" src="https://github.com/user-attachments/assets/3c96bcf6-eb23-4169-a193-b7981707e3da" />

    **마이페이지 및 프로필 수정**

    <!-- 이미지 첨부: 마이페이지 -->
    <img width="3200" height="2628" alt="마이페이지" src="https://github.com/user-attachments/assets/22ebc9ec-8039-4d1d-8a44-41416bca354b" />

    <!-- 이미지 첨부: 프로필 수정 -->

    </details>

    <details>
    <summary>메인 페이지</summary>

    <!-- 이미지 첨부: 메인 페이지 -->
    <img width="1163" height="2401" alt="memeowhub_main_page" src="https://github.com/user-attachments/assets/36f4ffa8-bfea-4df7-9ad6-1155b5dac69a" />

    </details>

    <details>
    <summary>상품 및 이모지</summary>

    **상품 목록 / 카테고리 / 검색**

    <!-- 이미지 첨부: 상품 목록 -->
    <img width="1163" height="2175" alt="memeowhub_products_search" src="https://github.com/user-attachments/assets/d700f514-3d91-40f5-a977-a34170791158" />

    <!-- 이미지 첨부: 상품 검색 -->
    <img width="1163" height="2175" alt="memeowhub_products_search_q" src="https://github.com/user-attachments/assets/ae3321e8-82f6-4eeb-bc73-1f4e760a4870" />

    **상품 및 디지털 아이템 상세**

    <!-- 이미지 첨부: 상품 상세 -->
   <img width="1163" height="3076" alt="상품 상세" src="https://github.com/user-attachments/assets/592d18dc-0adc-402b-96f5-06250c48ace9" />

    <!-- 이미지 첨부: 이모지 상세 -->
    <img width="1163" height="3030" alt="memeowhub_emojis" src="https://github.com/user-attachments/assets/a952bd14-5605-427a-92e8-2bd897495a34" />

    **상품 및 디지털 아이템 주문**

    <!-- 이미지 첨부: 상품 주문-->
      <img width="1163" height="2586" alt="상품 주문" src="https://github.com/user-attachments/assets/88723344-4707-441e-beec-24dc84714bb4" />

    **상품 초안 등록 및 심사**

    <!-- 이미지 첨부: 상품 등록 -->
   <img width="1163" height="4981" alt="memeowhub com_products_drafts_new" src="https://github.com/user-attachments/assets/bcb36ff4-ca71-4b68-9504-bdb31364ccec" />

    <!-- 이미지 첨부: 상품 심사 -->
   <img width="1163" height="3050" alt="상품 판매 요청 심사" src="https://github.com/user-attachments/assets/b3f4a3b4-6333-4f67-9506-c81a63189639" />

    </details>

    <details>
    <summary>장바구니 / 주문 / 결제</summary>

    **장바구니 및 주문 준비**
    - 상품 및 이모지
        - 상품 목록 / 카테고리 / 검색
            <!-- 이미지 첨부: 상품 목록 -->
            <img width="1163" height="2495" alt="memeowhub_commerce_catalog_all" src="https://github.com/user-attachments/assets/eed47da2-39cc-4ea1-a400-c708996b5ae8" />
            
            <!-- 이미지 첨부: 상품 검색 q="이모지" -->
            <img width="1163" height="2175" alt="memeowhub_products_search" src="https://github.com/user-attachments/assets/d700f514-3d91-40f5-a977-a34170791158" />

            <!-- 이미지 첨부: 상품 검색 q="지-" -->
          <img width="1163" height="2175" alt="memeowhub_products_search_q" src="https://github.com/user-attachments/assets/ae3321e8-82f6-4eeb-bc73-1f4e760a4870" />

    <!-- 이미지 첨부: 주문서 -->

    **타임세일 주문 및 결제**
            <!-- 이미지 첨부: 이모지 상세 -->
            <img width="1163" height="3030" alt="memeowhub_emojis" src="https://github.com/user-attachments/assets/a952bd14-5605-427a-92e8-2bd897495a34" />
        - 상품(상품/이모지/밈모지/프로모션) 주문
            <!-- 이미지 첨부: 이모지/상품/프로모션 상품 주문-->
            <img width="1163" height="2575" alt="memeowhub_order_emoji" src="https://github.com/user-attachments/assets/97b2d4b5-2218-49b6-90eb-9be8e882280b" />

    **주문 내역 및 취소·환불**

    <!-- 이미지 첨부: 주문 하기 -->
   <img width="1163" height="2540" alt="memeowhub com_checkout_productId=eb5287f9-5617-4a01-ac1f-131f2165cc0d targetType=EMOJI quantity=1" src="https://github.com/user-attachments/assets/1871fa06-9546-467f-a14e-bf51fdd6ce8d" />

   <!-- 이미지 첨부: 주문 결제 -->
   <img width="1163" height="2540" alt="memeowhub com_checkout_productId=eb5287f9-5617-4a01-ac1f-131f2165cc0d targetType=EMOJI quantity=1 (1)" src="https://github.com/user-attachments/assets/dfab0bfd-2d4b-41f8-8ac9-1d7c9aa22a4f" />

   <!-- 이미치 첨부: 상품 주문 -->
   <img width="1163" height="2793" alt="memeowhub com_orders_products" src="https://github.com/user-attachments/assets/23e1d855-c294-4623-82ce-e5131521edbe" />
   
    <!-- 이미지 첨부: 취소 및 환불 -->
   <img width="1163" height="2440" alt="memeowhub com_orders_products__refund" src="https://github.com/user-attachments/assets/a14751ad-c9f6-4bcc-819e-4fadb634d385" />

    </details>

    <details>
    <summary>밈모지 제작</summary>

    **제작 의뢰 및 요청 현황**
      <img width="3200" height="2800" alt="커스텀 이모지 생성 페이지" src="https://github.com/user-attachments/assets/440deef1-2850-4fa0-9de8-69fba4e94c38" />

    <!-- 이미지 첨부: 제작 의뢰 -->
    - 장바구니 / 주문 / 결제
        - 장바구니
              
            <!-- 이미지 첨부: 장바구니 -->
            <img width="3200" height="6948" alt="장바구니 페이지" src="https://github.com/user-attachments/assets/fec03701-0efc-4ed6-8985-9c3b93489d90" />

        - 타임세일 등록 초안
            <!-- 이미지 첨부: 타임세일 등록 초안 -->
            <img width="1163" height="3168" alt="memeowhub com_promotions_new" src="https://github.com/user-attachments/assets/96602d8d-52ed-4e1f-a828-ddee3ef7687d" />

    <!-- 이미지 첨부: 제작 진행 현황 -->

    **초안 및 최종 심사**

    <!-- 이미지 첨부: 초안 심사 -->
<img width="1160" height="2389" alt="memeowhub com_promotions_reviews_EMOJI_ITEM_ENTITLEMENT" src="https://github.com/user-attachments/assets/14669049-5422-4e31-94c5-a9f2245ab8a0" />

    <!-- 이미지 첨부: 최종 결과 확인 -->

    </details>

    <details>
    <summary>프로모션</summary>

    <!-- 이미지 첨부: 프로모션 목록 -->
<img width="1160" height="1590" alt="memeowhub com_promotions_all" src="https://github.com/user-attachments/assets/4329898a-0c1d-40ed-bfe3-5b3726fdd027" />

    <!-- 이미지 첨부: 프로모션 신청 -->
   <img width="1163" height="4981" alt="memeowhub com_products_drafts_new" src="https://github.com/user-attachments/assets/b4edc121-f0ab-4f10-b335-d49c70217645" />
    <!-- 이미지 첨부: 프로모션 심사 -->
   <img width="1160" height="2564" alt="memeowhub com_promotions_admin_final-reviews_EMOJI_ITEM_ENTITLEMENT%2385530b33-fc9b-3257-bacd-50358171bab8%23EMOJI%23eb5287f9-5617-4a01-ac1f-131f2165cc0d" src="https://github.com/user-attachments/assets/e08f6259-29d1-4f52-ba50-ca7f108cced9" />

    </details>

    <details>
    <summary>커뮤니티</summary>

    <!-- 이미지 첨부: 게시글 목록 -->
   <img width="1160" height="2939" alt="memeowhub com_posts_all" src="https://github.com/user-attachments/assets/18be5671-4ac5-4ad7-bb4f-859988206e01" />
    <!-- 이미지 첨부: 게시글 상세 및 댓글 -->
   <img width="1303" height="2510" alt="memeowhub com_posts_all-post-v1 (1)" src="https://github.com/user-attachments/assets/5f8d5aff-3a6a-4619-a114-975e7794d423" />


    </details>

    <details>
    <summary>알림 / AI 고객센터</summary>

    <!-- 이미지 첨부: 개인 알림 -->
   <img width="1303" height="3285" alt="memeowhub com_health-check (1)" src="https://github.com/user-attachments/assets/e78c4959-b916-45c9-a3de-c67ef0ab1fed" />
    <!-- 이미지 첨부: AI 고객센터 답변 -->
   <img width="465" height="709" alt="image" src="https://github.com/user-attachments/assets/23cb9577-c534-49b5-87ad-aeeaea1cd1e2" />

    <!-- 이미지 첨부: 상품 추천 -->
   <img width="456" height="718" alt="image" src="https://github.com/user-attachments/assets/45a0da96-723d-4dfc-a875-7004c76924fb" />

    </details>

    <details>
    <summary>관리자</summary>

    <!-- 이미지 첨부: 관리자 페이지 -->
   <img width="1303" height="2745" alt="memeowhub com_admin" src="https://github.com/user-attachments/assets/ff8e41f8-3a40-47cf-a1fd-b764d4d2483a" />

    </details>

6. **Technical Decision**
   <details>
       <summary>Cognito 소셜 로그인과 서버 세션 기반 인증 상태 관리</summary>

   - 문제 상황
       - 소셜 로그인 이후 페이지 새로고침, 인증 만료 및 여러 화면의 동시 요청에서 로그인 상태를 일관되게 유지해야 했습니다.
       - 사용자 상태를 확인할 때마다 Cognito 갱신을 호출하면 불필요한 요청이 발생할 수 있었습니다.
   - 도입 이유
       - 인증 세션의 유효성은 서버에서 확인하고, 프론트엔드는 이에 따라 로그인 상태와 역할별 화면을 제어하도록 설계했습니다.
   - 구현 방식
       - 카카오 소셜 로그인은 Cognito 연동 경로로 이동하며, 인증 API 요청에는 `credentials: include`를 사용합니다.
       - `AuthProvider`의 초기 인증 확인은 세션 쿠키로 보호된 `/me` 조회를 기준으로 하고, React Context를 통해 로그인 상태와 사용자 정보를 공유합니다.
       - 보호 요청에서 401이 반환되면 세션 갱신 후 요청을 한 번 다시 수행합니다. 동시에 실행되는 세션 갱신 요청은 하나의 진행 중인 Promise를 공유합니다.
       - `AuthenticatedRoute`, `AdminRoute` 등의 컴포넌트가 접근 화면을 제어하고, 실제 API 접근 권한은 백엔드에서 검증합니다.
   - 기대 효과
       - 새로고침 및 인증 만료 후에도 서버의 세션 상태에 맞춰 화면을 구성할 수 있습니다.
       - 공통 인증 처리로 화면마다 반복되는 로그인 확인과 세션 갱신 코드를 줄일 수 있습니다.
   - 관련 코드
       - [AuthProvider](prod-frontend/src/features/auth/components/AuthProvider.tsx) · [세션 API](prod-frontend/src/features/auth/api/authSession.ts) · [백엔드 Session Authorizer](https://github.com/parkjihwanKr/multi-module-project/blob/master/user/adapters/lambda-auth-refresh/src/main/java/com/memecommerce/user/adapters/lambda/auth/session/SessionAuthorizerHandler.java)
   </details>

   <details>
       <summary>StandardResponse 기반 공통 API 응답 및 오류 처리</summary>

   - 문제 상황
       - 여러 도메인의 API 응답과 오류를 화면별로 직접 처리하면 오류 메시지, 인증 만료 및 성공 여부에 대한 판단이 달라질 수 있었습니다.
   - 도입 이유
       - 백엔드 공통 응답 계약에 맞춰 성공 데이터의 추출과 예외 처리를 일관되게 수행하고자 했습니다.
   - 구현 방식
       - `readStandardResponse`에서 HTTP 상태, 응답의 성공 여부 및 데이터 유효성을 확인하고 중첩 응답에서 데이터를 추출합니다.
       - 입력 오류, 권한 부족, 리소스 미존재, 요청 제한 및 서버 오류를 공통 모달에 연결합니다.
       - 외부에 노출하기 적합한 메시지를 구분해 표시하고, 민감할 수 있는 상세 오류는 사용자에게 적합한 공통 메시지로 처리합니다.
       - 검색 및 상태 폴링처럼 화면 자체에서 오류를 표현하는 요청은 공통 모달을 생략할 수 있도록 구성했습니다.
   - 기대 효과
       - 응답 형식의 해석과 사용자 안내를 공통화하여 신규 도메인의 화면 및 API 연동 시 중복을 줄일 수 있습니다.
   - 관련 코드
       - [응답 처리](prod-frontend/src/features/auth/api/standardResponse.ts) · [주문 API 클라이언트](prod-frontend/src/features/orders/api/orderApiClient.ts) · [백엔드 StandardResponse](https://github.com/parkjihwanKr/multi-module-project/blob/master/common/api/src/main/java/com/memecommerce/common/api/response/StandardResponse.java)
   </details>

   <details>
       <summary>Presigned URL을 활용한 파일 직접 업로드와 비동기 초안 생성</summary>

   - 문제 상황
       - 상품 이미지, 증빙 파일, 이모지 압축 파일을 API 서버가 직접 수신하면 파일 전송에 따른 서버 처리 부담이 커집니다.
       - S3 파일 업로드와 상품·이모지 데이터 저장이 서로 다른 시점에 이루어져 부분 실패를 고려해야 했습니다.
   - 도입 이유
       - 브라우저에서 S3로 파일을 직접 전송하고, 파일 등록과 도메인 생성의 후속 처리를 백엔드에 맡기고자 했습니다.
   - 구현 방식
       - `POST /v1/uploads/presign`에 파일 메타데이터와 `clientFileId`, 업무 유형(`workflowType`) 및 업무 데이터(`workflowPayload`)를 전달합니다.
       - 업로드 전 파일별 허용 크기와 상품 입력 내용을 검사하며, 상품 이미지와 썸네일을 정해진 크기로 가공합니다.
       - 발급된 Presigned URL 및 헤더를 사용해 S3에 `PUT` 요청을 보내고, 여러 파일의 전송 결과를 확인합니다.
       - 백엔드는 File Outbox를 기록하고 예상 파일의 업로드를 확인한 후 상품·이모지 초안 생성을 비동기로 수행합니다. 재시도 및 보상 처리로 부분 실패를 다룹니다.
   - 기대 효과
       - 파일 전송을 일반 API 경로에서 분리하고 업로드 작업과 도메인 생성의 책임을 명확히 할 수 있습니다.
       - 파일 전송 완료와 최종 업무 객체 생성 상태를 별도로 확인할 수 있습니다.
   - 관련 코드
       - [Presigned URL 요청](prod-frontend/src/features/files/api/presignUploads.ts) · [상품 초안 업로드](prod-frontend/src/common/api/uploadProductDraftFiles.ts) · [백엔드 파일 처리 설계](https://github.com/parkjihwanKr/multi-module-project/blob/master/file/docs/workflow-style-refactor.md)
   </details>

   <details>
       <summary>타임세일 주문 접수·저장 분리 및 상태 조회</summary>

   - 문제 상황
       - 타임세일에 주문 요청이 몰릴 때 동기 응답에서 실제 주문 저장까지 기다리게 하면 처리 지연이 화면에 영향을 줄 수 있었습니다.
       - HTTP 202로 요청을 접수한 이후에도 실제 주문이 아직 준비되지 않은 상태가 존재합니다.
   - 도입 이유
       - 주문 접수와 처리를 분리하고, 프론트엔드가 사용자에게 실제 주문 준비 상태에 맞는 화면을 표시하도록 구성했습니다.
   - 구현 방식
       - 타임세일 주문은 `prepareBurstOrder`를 통해 전용 경로로 요청하고, 접수용 멱등성 키와 주문 정보를 `sessionStorage`에 보존합니다.
       - 비동기 접수 응답의 `requestId`를 저장하고 큐 상태 API를 1.5초 간격으로 다시 조회합니다.
       - `SUCCEEDED` 상태와 주문 ID를 확인하면 주문 상세를 다시 조회하여 실제 주문 금액을 반영한 후 결제 단계로 이동합니다. 실패 상태는 별도로 처리합니다.
       - 백엔드는 Lambda, SQS FIFO 및 DynamoDB를 이용해 주문 접수와 저장을 분리하고, 이모지 단일 그룹을 구매자·이모지 조합으로 분리해 소비 병목을 개선했습니다.
       - 개발 환경 Blue/Green 전환에서는 같은 요청의 멱등성 키 및 접수 경로를 유지해 전환 중 접수된 주문의 상태를 계속 조회할 수 있게 구성했습니다.
   - 검증 결과
       - 백엔드 주문 준비 부하 테스트는 200 RPS × 5초를 목표로 1,000건씩 5회 실행했습니다. 매회 첫 5초에 997건, 6초째에 3건이 발송되어 5초 발송 목표는 미달했습니다.
       - 모든 회차에서 1,000건이 HTTP 202로 접수됐고, 최초 발송 후 300초 이내에 주문 상세의 주문 ID 및 멱등성 키까지 일치함을 확인했습니다. 이 성과는 주문 준비 API의 검증 결과입니다.
   - 기대 효과
       - 사용자가 주문 접수 상태를 확인할 수 있으며, 실제 주문 준비가 완료되기 전에 결제를 시작하는 상황을 줄일 수 있습니다.

   - 관련 코드
       - [체크아웃](prod-frontend/src/features/orders/pages/CheckoutPage.tsx) · [타임세일 주문 API](prod-frontend/src/features/orders/api/prepareBurstOrder.ts) · [부하 테스트 기록](https://github.com/parkjihwanKr/multi-module-project/blob/master/order/docs/burst-emoji-item-order-comparison.md) · [Blue/Green 전환 기록](https://github.com/parkjihwanKr/multi-module-project/blob/master/docs/deploy-blue-green.md)
   </details>

   <details>
       <summary>Toss Payments 연동과 결제 멱등성 유지</summary>

   - 문제 상황
       - 결제창에서 서비스로 돌아오는 과정에 페이지 이동이 발생하고, 승인 응답 유실이나 내부 저장 실패 시 재요청이 발생할 수 있습니다.
       - 클라이언트에서 결제 결과만 보고 주문, 결제 및 재고의 최종 상태를 판단하면 각 단계의 처리 결과가 어긋날 수 있습니다.
   - 도입 이유
       - 주문 준비에서 확정된 주문 정보를 바탕으로 결제를 진행하고, 같은 결제 승인 요청을 식별할 수 있도록 구성했습니다.
   - 구현 방식
       - 주문 준비 완료 후 서버의 주문 ID와 금액을 사용해 Toss Payments 모의 결제를 요청합니다.
       - 결제창 이동 전 주문 ID, 결제 멱등성 키, 타임세일 여부를 `sessionStorage`에 보존하고 결제 결과로 돌아오면 저장된 정보를 사용해 승인 API를 호출합니다.
       - 일반 결제와 타임세일 승인 경로를 구분하고 `Idempotency-Key`를 전송합니다.
       - 백엔드는 외부 승인 결과가 불명확할 때 기존 PG 결과를 확인하고, Payment와 Outbox를 한 DynamoDB 트랜잭션으로 저장합니다. Stream·SQS를 통해 후속 주문과 재고 처리를 진행합니다.
   - 검증 결과
       - 로컬 PG 및 AWS 대역을 사용한 백엔드 연계 테스트에서 승인 후 저장 실패, 이벤트 재전달 및 예약 중복 소비 여부를 검증했습니다.
   - 기대 효과
       - 결제창 이동 이후에도 승인 요청을 동일하게 식별할 수 있어 재처리 시 주문과 결제의 정합성을 유지하는 데 도움이 됩니다.
   - 관련 코드
       - [체크아웃](prod-frontend/src/features/orders/pages/CheckoutPage.tsx) · [결제 승인 API](prod-frontend/src/features/orders/api/confirmPayment.ts) · [백엔드 로컬 연계 테스트](https://github.com/parkjihwanKr/multi-module-project/blob/master/payment/docs/burst-order-payment-local-tests.md)
   </details>

   <details>
       <summary>상품명 검색과 자연어 상품 추천의 분리</summary>

   - 문제 상황
       - 이름이 기억나는 상품을 찾는 경우와 분위기·용도 등 원하는 상품의 특징을 표현하는 경우의 검색 의도가 다릅니다.
       - 여러 상품 유형을 공통 목록으로 제공할 때 유형, 카테고리, 태그 등의 조건과 검색 결과의 페이지 상태를 처리해야 했습니다.
   - 도입 이유
       - 검색과 추천의 목적에 맞는 백엔드 경로를 각각 사용하되, 프론트엔드에서는 공통 카탈로그 응답으로 결과를 표시하고자 했습니다.
   - 구현 방식
       - 상품명 검색은 `/v1/commerce-catalogs/search`, 추천은 `/v1/commerce-catalogs/search/recommendations`에 요청합니다.
       - 검색 유형, 카테고리, 태그, 검색어 및 다음 페이지 토큰을 쿼리 조건으로 전달하고, 조회 결과를 공통 카탈로그 타입으로 처리합니다.
       - 검색 요청에는 AbortSignal과 타임아웃을 적용하여 검색 조건이 바뀌거나 응답이 지연되는 상황에 대응합니다.
       - 백엔드는 정확·부분 이름 일치와 TITLE 벡터 후보 검증 경로를 사용하고, 자연어 추천은 설명·카테고리·태그를 포함한 RECOMMENDATION 문서로 의미 검색을 수행합니다. 두 경로 모두 최신 공개 판매 조건을 재검증합니다.
   - 기대 효과
       - 이름 검색과 목적 중심의 추천을 각각 지원하면서 프론트엔드의 목록·상세 표시 구조를 재사용할 수 있습니다.
       - 공개 상품 정보 변경과 색인 갱신 시점 차이에서 발생할 수 있는 오래된 결과도 서버의 현재 상태 검증으로 줄일 수 있습니다.
   - 이미지 첨부

       <!-- 이미지 첨부: 상품명 검색 및 추천 결과 -->

   - 관련 코드
       - [검색 API](prod-frontend/src/features/search/api/searchProducts.ts) · [검색 화면](prod-frontend/src/features/search/pages/SearchCommerceCatalogPage.tsx) · [백엔드 검색 설계](https://github.com/parkjihwanKr/multi-module-project/blob/master/commerce-catalog/docs/catalog-vector-search-design.md)
   </details>

   <details>
       <summary>프론트엔드 입력 검증과 백엔드 콘텐츠 정책의 공통화</summary>

   - 문제 상황
       - 상품, 이모지, 프로모션 및 밈모지 초안의 입력 정책이 화면마다 달라지면 같은 입력에 대해서도 다른 오류가 발생할 수 있습니다.
       - 서버에 요청하거나 파일을 전송한 후에야 제한 문자를 알게 되면 사용자의 재입력과 업로드가 필요합니다.
   - 도입 이유
       - 제출 전 입력 정책을 확인할 수 있도록 프론트엔드 검증을 공통화하고, 백엔드 정책과의 차이를 줄이고자 했습니다.
   - 구현 방식
       - 공통 `contentTextPolicy`에서 제목, 이름 및 설명에 대한 허용 문자와 욕설 정책을 검증합니다.
       - 상품 및 이모지 초안의 파일 업로드 전에 입력 정책을 검사하고, 오류에 해당하는 내용을 안내합니다.
       - 백엔드 욕설 사전을 기준으로 프론트엔드 사전을 동기화하며 서버의 `ContentTextAssert`를 최종 검증 기준으로 사용합니다.
       - Node 내장 테스트 러너로 공통 입력 정책과 업로드 전 검증을 확인할 수 있도록 구성했습니다.
   - 기대 효과
       - 도메인마다 반복되는 입력 검증을 줄이고 잘못된 요청을 전송하기 전에 사용자가 수정할 수 있도록 돕습니다.
   - 관련 코드
       - [콘텐츠 정책](prod-frontend/src/utils/contentTextPolicy.ts) · [정책 테스트](prod-frontend/src/utils/contentTextPolicy.test.mjs) · [사전 동기화](prod-frontend/scripts/sync-content-policy.mjs) · [백엔드 콘텐츠 검증](https://github.com/parkjihwanKr/multi-module-project/blob/master/common/contract/src/main/java/com/memecommerce/common/contract/ContentTextAssert.java)
   </details>

   <details>
       <summary>GitHub Actions와 S3·CloudFront 기반 SPA 배포</summary>

   - 문제 상황
       - SPA는 하위 경로에서 새로고침할 경우 웹 서버가 해당 경로의 정적 파일을 찾지 못할 수 있습니다.
       - HTML 및 빌드된 정적 파일을 동일한 캐시 정책으로 배포하면 배포 이후 브라우저에 이전 버전의 화면이 남을 수 있습니다.
   - 도입 이유
       - 프론트엔드 정적 리소스와 서버리스 API를 독립적으로 배포하고, 경로 접근 및 캐시 정책을 안정적으로 관리하고자 했습니다.
   - 구현 방식
       - GitHub Actions에서 npm 의존성 설치와 TypeScript·Vite 빌드를 수행하고 산출물을 S3의 `/prod` 경로에 배포합니다.
       - OIDC 기반 IAM Role 인증을 사용하고 CloudFormation 출력에서 공개 파일·JSON CDN 경로를 조회해 빌드에 연결합니다.
       - CloudFront OAC를 적용해 S3 원본 접근을 제어하며 HTTPS를 사용합니다.
       - SPA의 하위 경로 접근 시 403/404 응답을 `index.html`에 매핑하고, `index.html`에는 no-store, 정적 빌드 파일에는 장기 캐시를 적용합니다. 배포 후 CloudFront 캐시 무효화를 수행합니다.
   - 기대 효과
       - 사용자 화면의 직접 링크 접근을 지원하고, 새로운 웹 배포와 기존 캐시의 사용을 관리할 수 있습니다.
       - 정적 웹 화면 배포 과정과 서버리스 API 기능의 변경 범위를 분리할 수 있습니다.
   - 관련 코드
       - [프론트엔드 배포 워크플로](.github/workflows/deploy-prod-frontend.yml) · [Vite 설정](prod-frontend/vite.config.ts)
   </details>
