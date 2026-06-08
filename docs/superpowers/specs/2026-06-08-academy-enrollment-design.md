# 학원 수강신청 사이트 설계 문서

**작성일**: 2026-06-08  
**상태**: 승인됨  
**기술스택**: React (Vite) + Supabase + Google Sheets + Vercel

---

## 1. 프로젝트 개요

학원의 개강 강좌를 홍보하고 수강 신청을 받는 반응형 웹사이트.  
신청 데이터는 Supabase(관리 목적)와 Google Sheets(열람 목적) 두 곳에 동시 저장된다.

**강좌 4종**: 컴퓨터활용 / Figma UI/UX / 전산세무 / 영상반

---

## 2. 전체 아키텍처

```
[사용자 브라우저]
    ↓ 수강신청 제출
[React (Vite) — Vercel 배포]
    ↓ 동시 저장
    ├─ [Supabase DB]  ← 관리자 페이지 데이터 소스
    │       ↓ DB Webhook (Insert 이벤트)
    │   [Supabase Edge Function]
    │       ↓ HTTP POST
    └─ [Google Apps Script Web App]
            ↓
       [Google Sheets] ← 학원 직원 확인용
```

**페이지 구성**

| 경로 | 용도 |
|------|------|
| `/` | 메인 — 강좌 홍보 + 수강신청 버튼 |
| `/admin` | 관리자 — 신청자 목록, 상태관리, 메모, 카카오톡 연결 |

---

## 3. 데이터 모델 (Supabase)

### `courses` 테이블

| 컬럼 | 타입 | 제약 |
|------|------|------|
| `id` | smallint PK | 1,2,3,4 |
| `slug` | text UNIQUE NOT NULL | `'computer'`, `'figma'`, `'tax'`, `'video'` |
| `name` | text NOT NULL | 화면 표시명 |

### `applications` 테이블

| 컬럼 | 타입 | 제약 |
|------|------|------|
| `id` | uuid PK | DEFAULT gen_random_uuid() |
| `created_at` | timestamptz | DEFAULT now() |
| `course_id` | smallint FK | → courses.id NOT NULL |
| `name` | text | NOT NULL |
| `birth_date` | date | NOT NULL |
| `gender` | text | CHECK IN ('남','여') NOT NULL |
| `phone` | text | NOT NULL |
| `address` | text | NOT NULL |
| `military` | text | CHECK IN ('해당없음','복무중','복무완료','면제'), NULL 허용 (여성은 null) |
| `national_employment` | boolean | NOT NULL DEFAULT false |
| `employment_hours` | text | CHECK IN ('무직','15시간미만','15시간이상') NOT NULL |
| `motivation` | text | |
| `privacy_agreed` | boolean | NOT NULL DEFAULT false |
| `status` | text | CHECK IN ('접수','상담예정','상담완료') DEFAULT '접수' |
| `memo` | text | 관리자 메모 |
| `kakao_link` | text | 관리자 입력 오픈카톡 링크 |

---

## 4. 파일 구조

```
HomeProto/
├── public/                      # 정적 파일 (이미지 등)
├── src/
│   ├── data/
│   │   └── courses.js           # ★ 비개발자 수정 포인트 — 강좌 데이터
│   ├── components/
│   │   ├── CourseCard.jsx        # 강좌 카드 (재사용)
│   │   ├── ApplyModal.jsx        # 수강신청 모달
│   │   └── FormField.jsx         # 폼 입력 공통 컴포넌트 (재사용)
│   ├── pages/
│   │   ├── Home.jsx              # 메인 홍보 페이지
│   │   └── Admin.jsx             # 관리자 페이지
│   ├── lib/
│   │   ├── supabase.js           # Supabase 클라이언트 설정
│   │   └── sheetsSync.js         # Google Apps Script 연동 헬퍼
│   ├── App.jsx                   # 라우팅 (/ 와 /admin)
│   └── main.jsx                  # 진입점
├── supabase/
│   └── functions/
│       └── notify-sheets/
│           └── index.ts          # Edge Function — Sheets로 데이터 전달
├── .env.example                  # 환경변수 샘플
├── README.md
└── vite.config.js
```

**500줄 이하 원칙**: 각 파일 상단에 파일 용도·작성일·수정 가능 항목 주석 명시.

---

## 5. 신청 폼 필드 명세

**항상 표시**
- 이름 (text, required)
- 생년월일 (date picker, required)
- 성별 (라디오: 남/여, required)
- 전화번호 (tel, required)
- 주거지 (text, required)
- 국민취업제도 참여 여부 (체크박스)
- 근로여부 (라디오: 무직/15시간미만/15시간이상)
- 지원동기 (textarea)
- 개인정보 수집·이용 동의 (체크박스 + 설명문, required)

**성별 = 남 일 때만 표시**
- 병역사항 (라디오: 해당없음/복무중/복무완료/면제)

---

## 6. 관리자 페이지 기능

- **접근 제어**: `.env`의 `VITE_ADMIN_PASSWORD`와 일치 시 입장
- **신청자 목록**: 강좌별 필터, 신청일 역순 정렬
- **상담 상태 변경**: 접수 → 상담예정 → 상담완료 (드롭다운)
- **메모 입력**: 각 신청자에 자유 텍스트 메모
- **카카오톡 연결**: 오픈카톡 링크 저장 + 버튼 클릭 시 새 탭 열기

---

## 7. Google Sheets 동기화 흐름

1. `applications` INSERT 이벤트 → Supabase Webhook 발생
2. Edge Function `notify-sheets` 실행 → Google Apps Script Web App URL로 POST
3. Apps Script가 스프레드시트에 행 추가 (강좌별 시트 분리)
4. 학원 직원이 Google Sheets에서 신청자 확인 후 상담 연결

---

## 8. 환경변수 목록

**Vercel 환경변수** (프론트엔드 + 빌드 시점)
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_ADMIN_PASSWORD=
```

**Supabase Edge Function 시크릿** (서버사이드 전용, Vercel에 넣지 않음)
```
SHEETS_WEBHOOK_URL=     # Google Apps Script Web App 배포 URL
```
> Supabase 대시보드 → Edge Functions → Secrets 에서 설정

---

## 9. 비개발자 수정 가이드

| 수정 내용 | 수정 파일 | 난이도 |
|-----------|-----------|--------|
| 강좌 홍보 문구/일정/금액 변경 | `src/data/courses.js` | ★☆☆ |
| 관리자 비밀번호 변경 | Vercel 대시보드 환경변수 | ★☆☆ |
| Google Sheets 연동 URL 변경 | Vercel 대시보드 환경변수 | ★☆☆ |
| 새 강좌 추가 | `courses.js` + Supabase `courses` 테이블 1행 추가 | ★★☆ |

---

## 10. 개발 단계 (구현 계획에서 상세화)

1. Vite + React 프로젝트 초기화
2. Supabase 프로젝트 생성 + 마이그레이션 작성
3. 메인 페이지 (CourseCard, ApplyModal, FormField)
4. Supabase 신청 저장 연동
5. Google Apps Script 작성 + Edge Function 연동
6. 관리자 페이지 구현
7. 반응형 스타일 적용
8. Vercel 배포 + 환경변수 설정
