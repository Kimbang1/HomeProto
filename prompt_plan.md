# 구현 계획: 신청자 상세 정보 — 멀티 플로팅 창 + 5탭 재설계

> 대상 리포지토리: `HomeProto`(백엔드, Part A) + `AdminDashBoard`(프론트엔드, Part B) — 별도 git 저장소

## 배경 / 현재 상태

- `AdminDashBoard/src/app/components/ApplicantDetailSheet.tsx`: Radix `Sheet`(우측 슬라이드, 단일 인스턴스). 설문 9필드(접기 없음), 업무상태(상담상태/등록상태 Select + `scheduled_date` 네이티브 `<input type="date">`), 카카오 연결 버튼, 상담이력(목록 + 텍스트+네이티브 날짜 등록폼)만 제공.
- 블랙리스트, 등록예정일, 재전화문의 — DB/API/UI 어디에도 없음 (마이그레이션 008까지 확인).
- `consultation_logs.consultation_date`는 이미 있고 GET/POST는 동작하지만 **PATCH(날짜 수정)는 없음**.
- `CourseDetailPage.tsx`가 `selectedApplication`/`sheetOpen` 단일 state로 시트를 열고 닫음 → 동시에 1개만 가능.
- `ApplicantDetailSheet`/Radix `Sheet`는 이 파일에서만 사용 → 교체 시 다른 영향 없음.

## 결정된 사항 (사용자 확인)

- 멀티 창은 **react-rnd**로 구현 (드래그+리사이즈, `onResize`로 탭바 반응형 처리).
- 같은 신청자를 다시 클릭하면 **기존 창을 맨 앞으로 포커스**(중복 생성 안 함).

---

## Part A — Backend (HomeProto)

### A1. 마이그레이션 009 — 블랙리스트 / 등록예정일 / 재전화문의

`supabase/migrations/009_applicant_detail_extensions.sql` 신규:

```sql
ALTER TABLE applications ADD COLUMN is_blacklisted boolean NOT NULL DEFAULT false;
ALTER TABLE applications ADD COLUMN blacklist_reason text CHECK (char_length(blacklist_reason) <= 500);
ALTER TABLE applications ADD COLUMN enrollment_date date;

CREATE INDEX idx_applications_is_blacklisted ON applications (is_blacklisted) WHERE is_blacklisted = true;

CREATE TABLE callback_logs (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid        NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  callback_date  date        NOT NULL,
  memo           text        NOT NULL CHECK (char_length(memo) <= 2000),
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_callback_logs_application_id ON callback_logs (application_id);
ALTER TABLE callback_logs ENABLE ROW LEVEL SECURITY;
```

검증: `npx supabase db push`

### A2. `admin` 함수 — 블랙리스트/등록예정일 필드

`supabase/functions/admin/index.ts`:
- `patchSchema`에 추가: `is_blacklisted: z.boolean().optional()`, `blacklist_reason: z.string().max(500).or(z.literal('')).nullable().optional()`, `enrollment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional()`
- GET SELECT 컬럼에 `is_blacklisted, blacklist_reason, enrollment_date` 추가 (기존 inline select 문자열 그대로 확장 — schema.ts로 분리하지 않고 surgical하게 추가)
- GET에 `is_blacklisted=true` 쿼리 파라미터 → `.eq('is_blacklisted', true)` 필터 (선택 사항, 향후 확장용으로 가볍게 추가)
- PATCH의 두 SELECT(응답용)도 동일 컬럼 추가

### A3. `admin-consultations` 함수 — 상담 이력 날짜 수정(PATCH)

`supabase/functions/admin-consultations/index.ts`:
- `patchSchema = z.object({ id: z.string().uuid(), consultation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })` 추가
- PATCH 핸들러 추가: `consultation_logs`에서 `id`로 `consultation_date` 업데이트 → 갱신된 행 반환, `admin_access_log`에 `data_update` 기록

### A4. `admin-callbacks` 함수 신규 (재전화문의 이력)

`supabase/functions/admin-callbacks/index.ts` (admin-consultations 구조 미러링):
- GET `?application_id=` → `callback_logs`를 `callback_date desc, created_at desc`로 조회 → `{ logs }`
- POST `{ application_id, callback_date, memo }` → insert → `{ log }`
- `supabase/config.toml`에 `[functions.admin-callbacks] verify_jwt = false` 추가

### A5. 배포

```bash
npx supabase db push
npx supabase functions deploy admin --no-verify-jwt
npx supabase functions deploy admin-consultations --no-verify-jwt
npx supabase functions deploy admin-callbacks --no-verify-jwt
```

---

## Part B — Frontend (AdminDashBoard)

### B1. 의존성

`npm install react-rnd` (드래그+리사이즈)

### B2. 타입 / API 확장

`src/app/lib/types.ts`:
- `Application`에 `is_blacklisted: boolean`, `blacklist_reason: string | null`, `enrollment_date: string | null` 추가
- `CallbackLog` 인터페이스 신규: `{ id, application_id, callback_date, memo, created_at }`

`src/app/lib/api.ts`:
- `updateApplication` body 타입에 `is_blacklisted?`, `blacklist_reason?`, `enrollment_date?: string | null` 추가
- `updateConsultationDate(token, logId, consultationDate)` 신규 — PATCH `/admin-consultations`
- `getCallbacks(token, applicationId)`, `addCallback(token, applicationId, callbackDate, memo)` 신규 — `/admin-callbacks`

### B3. `DateFieldPopover` 공용 컴포넌트

`src/app/components/applicant-detail/DateFieldPopover.tsx`: 기존 `ui/popover.tsx` + `ui/calendar.tsx`(react-day-picker)로 캘린더 선택 UI. 모든 날짜 항목(상담예정일, 상담이력 날짜수정/등록, 등록예정일, 재전화문의 날짜)에서 재사용 → **요구사항 1, 4 충족**.

### B4. 창 관리 — `useDetailWindows` 훅

`src/app/lib/useDetailWindows.ts`:
- state: `windows: { applicationId: string; x: number; y: number; width: number; height: number; zIndex: number }[]`
- `openWindow(application)`: 이미 열려있으면 해당 창 `zIndex`를 최대값+1로 (포커스만), 없으면 새 창을 cascade 오프셋(예: 기존 개수 × 30px, 화면 안쪽으로 wrap)으로 추가
- `closeWindow(applicationId)`, `bringToFront(applicationId)`, `updateGeometry(applicationId, geometry)` (react-rnd `onDragStop`/`onResizeStop`에서 호출)

### B5. `ApplicantDetailWindow` 셸 (Sheet 대체)

`src/app/components/applicant-detail/ApplicantDetailWindow.tsx`:
- `ReactDOM.createPortal`로 `document.body`에 렌더 (각 인스턴스가 독립적으로 떠 있어야 함)
- `<Rnd>`로 감싸기: `position`/`size`는 훅의 geometry, `dragHandleClassName`으로 헤더만 드래그, `minWidth`/`minHeight` 지정, `onDragStop`/`onResizeStop` → `updateGeometry`, 클릭 시 `bringToFront`
- 헤더: `이름 상세 정보` + 닫기(X) — 그 외 chrome 없음
- 본문은 **`<div class="p-6 flex flex-col h-full">` 단일 컨테이너** (요구사항 2):
  - **TOP**: 설문 9필드 전부 표시, "더보기" 없음 (요구사항 5) — 상담상태/등록상태 Select 포함
  - **MIDDLE**: 탭 navbar — `grid grid-cols-5`로 5탭이 항상 컨테이너 너비를 동일 분할 → react-rnd `onResize` 시 width가 자동으로 같이 줄어듬(그리드 특성). 활성 탭은 해당 탭의 accent 색 배경 + 아이콘, 비활성은 회색 (요구사항 6-1 "활성 구분")
  - **BOTTOM**: `<div class="flex-1 overflow-y-auto p-5">` — 활성 탭 컴포넌트 렌더링

### B6. 5개 탭 컴포넌트 (`applicant-detail/`) — 탭별 시각적 구분 (요구사항 6-0, 6-1)

각 탭은 자기 영역을 색이 있는 카드(`bg-{accent}-50 border border-{accent}-200 rounded-xl p-4`)로 감싸고, **입력/선택 가능한 영역만 `bg-white border rounded-md` 인셋 블록**으로 별도 표시해 "여기를 누르면 된다"를 구분:

| 탭 | 파일 | accent | 핵심 기능 |
|---|---|---|---|
| 상담예약 | `ConsultationTab.tsx` | blue | `scheduled_date` DateFieldPopover, 이력 목록(날짜수정 DateFieldPopover 포함), 등록폼(DateFieldPopover+Textarea) |
| 등록예정 | `EnrollmentTab.tsx` | green | `enrollment_date` DateFieldPopover + "지정 안 함" |
| 재전화문의 | `CallbackTab.tsx` | amber | `callback_logs` 목록 + 등록폼(DateFieldPopover+Textarea) |
| 카톡 링크 | `KakaoLinkTab.tsx` | kakao yellow | `kakao_link` Input+저장, "상담 연결" 버튼, "보내기"(항상 disabled+tooltip) |
| 블랙리스트 | `BlacklistTab.tsx` | red | `is_blacklisted` Switch + `blacklist_reason` Textarea + 저장 |

### B7. `CourseDetailPage.tsx` 연결

- `selectedApplication`/`sheetOpen` state, `<ApplicantDetailSheet>` 제거
- `useDetailWindows()` 사용, `handleSelectApplicant` → `openWindow(found)`
- `?application=` 쿼리 파라미터 effect도 `openWindow` 호출로 변경
- `{windows.map(w => <ApplicantDetailWindow key={w.applicationId} ... />)}` 렌더
- `ApplicantDetailSheet.tsx` 삭제

---

## 테스트 계획

- **백엔드**: 기존 inline zod 스키마에 케이스 추가하는 수준이라 별도 Deno 테스트 파일 없이, 배포 후 curl/포스트맨으로 PATCH `/admin-consultations`, GET/POST `/admin-callbacks`, PATCH `/admin`(블랙리스트/등록예정일) 응답 확인
- **프론트엔드** (vitest + RTL, `DateFieldPopover`는 모킹):
  - `useDetailWindows`: open(신규/중복 포커스), close, geometry 갱신
  - 5개 탭 컴포넌트: 각자의 핵심 인터랙션(날짜 변경 → API 호출 → 콜백, 등록 폼 제출 후 초기화 등)
- **수동 브라우저 검증** (`npm run dev`, :5174):
  - 신청자 A, B를 각각 클릭 → 2개의 독립 플로팅 창이 뜨는지
  - A를 다시 클릭 → 새 창 생성 없이 기존 창이 맨 앞으로 오는지
  - 창 드래그 이동, 리사이즈 시 탭 navbar 5칸이 같이 줄어드는지
  - 상담예약 탭: 상담예정일/이력 날짜 캘린더로 변경되는지(요구사항 1)
  - 등록예정/재전화문의 탭: 캘린더로 날짜 입력되는지(요구사항 4)
  - 상세정보(설문 9필드)가 더보기 없이 한 번에 보이는지(요구사항 5)
  - 블랙리스트 토글/사유 저장

---

## 영향 파일 요약

| 파일 | 변경 |
|---|---|
| `HomeProto/supabase/migrations/009_applicant_detail_extensions.sql` | 신규 |
| `HomeProto/supabase/functions/admin/index.ts` | patchSchema/SELECT 확장 |
| `HomeProto/supabase/functions/admin-consultations/index.ts` | PATCH 핸들러 추가 |
| `HomeProto/supabase/functions/admin-callbacks/index.ts` | 신규 |
| `HomeProto/supabase/config.toml` | admin-callbacks 등록 |
| `AdminDashBoard/package.json` | react-rnd 추가 |
| `AdminDashBoard/src/app/lib/types.ts` | Application/CallbackLog 확장 |
| `AdminDashBoard/src/app/lib/api.ts` | API 함수 추가 |
| `AdminDashBoard/src/app/lib/useDetailWindows.ts` | 신규 |
| `AdminDashBoard/src/app/components/applicant-detail/*` | 신규 (DateFieldPopover, ApplicantDetailWindow, 5탭) |
| `AdminDashBoard/src/app/components/ApplicantDetailSheet.tsx` | 삭제 |
| `AdminDashBoard/src/app/pages/CourseDetailPage.tsx` | 멀티 창 연결 |
