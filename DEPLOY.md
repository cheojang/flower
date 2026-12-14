# 🚀 배포 가이드 (휴대폰만으로 가능)

온실 홈페이지를 인터넷에 띄워서 **휴대폰에서 바로 여는 주소**를 만드는 방법입니다.
PC 없이 휴대폰 브라우저만으로 할 수 있어요. 순서대로 따라 하세요.

준비물: GitHub 계정(이미 있음), 약 15분.

---

> 💡 **이미 Supabase DB가 있다면** 1단계(Neon)를 건너뛰고 맨 아래
> [부록: Supabase 사용하기](#부록--supabase-db-사용하기) 를 보세요. 더 빠릅니다.

## 1단계 · 무료 데이터베이스 만들기 (Neon)

1. 휴대폰 브라우저로 **https://neon.tech** 접속 → **Sign up** → *Continue with GitHub* (제일 간편)
2. **Create project** (또는 New Project)
   - Project name: `onsil` (아무거나)
   - Region: **Singapore** 또는 **Tokyo** (한국에서 가까움)
3. 만들어지면 **Connection string**(연결 문자열)이 보입니다.
   - `Pooled connection` 토글은 **끄고(OFF)** 나오는 주소를 복사하세요.
   - `postgresql://...neon.tech/...?sslmode=require` 형태입니다.
   - ✅ 이 주소를 메모장 등에 잠깐 보관 (2단계에서 사용)

---

## 2단계 · Vercel에 배포하기

1. 휴대폰 브라우저로 **https://vercel.com** 접속 → **Sign Up** → *Continue with GitHub*
2. **Add New… → Project**
3. 저장소 목록에서 **`cheojang/flower`** 옆 **Import** 선택
   - (목록에 없으면 *Adjust GitHub App Permissions* 에서 flower 저장소 접근 허용)
4. **Environment Variables**(환경 변수) 펼치고 아래 값들을 추가:

   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | 1단계에서 복사한 Neon 연결 문자열 |
   | `NEXTAUTH_SECRET` | 아무 긴 무작위 문자열 (관리자 로그인 서명용) |
   | `ADMIN_PASSWORD` | 원하는 관리자 비밀번호 (처음 로그인 후 관리자 화면에서 바꿀 수 있어요) |
   | `RESEND_API_KEY`, `OWNER_EMAIL` | (선택) 새 문의 알림·비밀번호 재설정 메일용. 아래 '메일 알림' 참고 |

5. **Deploy** 버튼 클릭 → 1~2분 기다리면 완료 🎉
6. 완료 화면의 주소(예: `https://flower-xxxx.vercel.app`)를 누르면 **휴대폰에서 바로 열립니다.**
   - 관리자: 그 주소 뒤에 `/admin` → 위에서 정한 `ADMIN_PASSWORD`로 로그인

> ⚠️ 만약 첫 배포가 비어 보이면(README만): Vercel 프로젝트 → **Settings → Git →
> Production Branch** 를 `claude/flower-shop-website-9mYKj` 로 바꾸고 저장 →
> **Deployments → Redeploy**. (또는 이 브랜치를 `main`에 합치면 이 단계가 필요 없어요.)

---

## 메일 알림 켜기 (선택, 권장)

새 문의가 오면 사장님 메일로 알려주고, 비밀번호를 잊었을 때 재설정 링크를 보내는 기능이에요.

1. https://resend.com 무료 가입 → API Keys 에서 키 생성
2. Vercel → Settings → Environment Variables 에 추가
   - `RESEND_API_KEY` = 발급받은 키
   - `OWNER_EMAIL` = 알림 받을 메일 (처음에는 Resend 가입 메일만 가능. 다른 주소는 Resend 에서 도메인 등록 필요)
3. Redeploy

## 관리자 비밀번호를 잊었을 때

1. 로그인 화면의 **비밀번호를 잊으셨나요?** → 메일(위 설정 필요)로 30분짜리 링크가 가요.
2. 메일 설정이 안 되어 있다면(도와주는 분이 처리): Vercel 환경변수에 `ADMIN_PASSWORD`=새 비밀번호,
   `ADMIN_FORCE_ENV_PASSWORD`=`1` 을 넣고 Redeploy → 새 비밀번호로 로그인 → 관리자 화면 '🔑 비밀번호'에서
   원하는 비밀번호로 바꾼 뒤 `ADMIN_FORCE_ENV_PASSWORD` 를 지웁니다.

## 자주 묻는 질문

- **사진 업로드가 안 돼요** → 관리자 편집에서 `📷 사진 찍기` 또는 `🖼 앨범에서 고르기`를 쓰세요.
  사진은 자동으로 줄여서 DB에 저장됩니다. (이미지 주소 붙여넣기는 작은 링크 안에 있습니다.)
- **상품을 바꿨는데 안 보여요** → 잠시 후 새로고침. 데이터는 DB(Neon/Supabase)에 저장됩니다.
- **다시 배포해도 내 상품이 지워지지 않나요?** → 네, 안전합니다. 배포 과정(`vercel-build`)에서는
  초기 데이터(시드)를 **실행하지 않고**, 테이블 구조만 안전하게 맞춥니다(`prisma db push`,
  데이터가 지워질 변경이면 배포가 멈춥니다). 시드(`npm run seed`)는 상품이 하나도 없는
  빈 DB에서만 동작하며, 상품이 있으면 자동으로 건너뜁니다.

---

## 부록 · Supabase DB 사용하기

이미 Supabase 프로젝트가 있다면 Neon 대신 그대로 쓰면 됩니다. (Supabase도 PostgreSQL)

1. Supabase 대시보드 → **Settings(⚙️) → Database → Connection string**
2. **"Session pooler"** 탭의 문자열을 복사
   - Prisma 배포(테이블 생성)에 가장 안전하고 IPv4에서도 잘 됩니다.
3. 문자열의 `[YOUR-PASSWORD]` 를 실제 DB 비밀번호로 교체, 끝에 `?sslmode=require` 가
   없으면 추가
4. 이 값을 2단계 Vercel 환경변수 **`DATABASE_URL`** 에 넣고 Deploy

> ⚠️ 만약 배포 빌드가 DB 연결에서 실패하면, 같은 화면의 **"Direct connection"** 문자열로
> 바꿔서 다시 배포하세요. (Direct는 테이블 생성은 잘 되지만 동시접속이 많으면 한계가 있어요)

### 계정 위임(인수인계) 팁
- 가장 깔끔한 방법: **최종 운영자가 직접 GitHub·Supabase·Vercel에 가입**해서 처음부터
  본인 소유로 만드는 것. (나중에 이전하는 것보다 쉬움)
- 이미 만든 걸 넘길 때: 세 서비스 모두 멤버 초대/소유권 이전 가능
  (Vercel Team, Supabase Organization, GitHub 협업자/이전).
- DB를 Supabase 하나로 통합하면 운영자가 관리할 계정이 줄어 위임이 쉬워집니다.
