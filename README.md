# 학원 수강신청 사이트

학원 개강 강좌 홍보 및 수강 신청 웹사이트입니다.  
디자이너/개발자 없이도 강좌 내용을 수정하고, 신청자를 관리할 수 있도록 설계되었습니다.

---

## 사이트 구성

| 주소 | 역할 |
|------|------|
| `/` | 강좌 홍보 + 수강신청 버튼 |
| `/admin` | 신청자 목록 + 상담 관리 (비밀번호 필요) |

---

## 수강 신청 흐름

```
학생이 신청 버튼 클릭
    → 개인정보 입력 모달 작성
    → 제출
        ├─ Supabase DB 저장  (관리자 페이지용)
        └─ Google Sheets 자동 기록  (직원 열람용)
```

---

## 강좌 내용 수정 방법 (비개발자)

**파일 1개만 열면 됩니다**: `src/data/courses.js`

```js
// 이 파일에서 강좌 제목, 설명, 일정, 금액을 수정하세요.
// 저장 후 GitHub에 올리면 자동으로 사이트에 반영됩니다.

export const courses = [
  {
    id: 'computer',       // ← 변경 금지 (내부 ID)
    title: '컴퓨터 활용', // ← 강좌명 변경
    description: '홍보 문구를 여기에 적어주세요',
    schedule: '매주 월/수 오전 10시',
    price: '00만원',
    duration: '3개월',
  },
  // 나머지 강좌도 동일한 방식으로 수정
]
```

> **주의**: `id` 값(예: `'computer'`)은 절대 변경하지 마세요.  
> 다른 항목은 자유롭게 수정 가능합니다.

---

## 관리자 페이지 사용법

1. `/admin` 접속 → 비밀번호 입력
2. 강좌별 탭으로 신청자 목록 확인
3. 상담 상태 변경: `접수` → `상담예정` → `상담완료`
4. 메모 입력 후 저장
5. 카카오톡 연결 버튼으로 오픈카톡방 바로 이동

---

## 관리자 비밀번호 변경 방법

1. [Vercel 대시보드](https://vercel.com) 접속
2. 프로젝트 선택 → Settings → Environment Variables
3. `VITE_ADMIN_PASSWORD` 값 수정 후 저장
4. 자동 재배포 완료 후 새 비밀번호 적용

---

## 환경변수 목록

> 처음 배포 시 개발자에게 설정을 요청하세요.  
> 이후 비밀번호 변경 등은 위 방법으로 직접 가능합니다.

| 변수명 | 설명 |
|--------|------|
| `VITE_SUPABASE_URL` | Supabase 프로젝트 주소 |
| `VITE_SUPABASE_ANON_KEY` | Supabase 공개 키 |
| `VITE_ADMIN_PASSWORD` | 관리자 페이지 비밀번호 |
| `SHEETS_WEBHOOK_URL` | Google Sheets 자동 기록 연동 주소 |

---

## 파일별 역할 (개발자용)

```
src/
├── data/
│   └── courses.js        ★ 강좌 데이터 (비개발자 수정 포인트)
├── components/
│   ├── CourseCard.jsx     강좌 카드 UI 컴포넌트
│   ├── ApplyModal.jsx     수강신청 모달 + 폼
│   └── FormField.jsx      폼 입력 공통 컴포넌트
├── pages/
│   ├── Home.jsx           메인 홍보 페이지
│   └── Admin.jsx          관리자 페이지
├── lib/
│   ├── supabase.js        Supabase 연결 설정
│   └── sheetsSync.js      Google Sheets 동기화 헬퍼
└── App.jsx                페이지 라우팅
```

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| 프론트엔드 | React (Vite) |
| 데이터베이스 | Supabase (PostgreSQL) |
| 직원 열람 | Google Sheets (자동 동기화) |
| 배포 | Vercel |

---

## 수정 후 배포 방법

변경 사항을 저장하고 GitHub에 push하면 **Vercel이 자동으로 배포**합니다.  
별도 빌드/배포 명령어 없음.

---

## 문의

사이트 오류, 기능 추가, 강좌 구조 변경이 필요하면 개발자에게 연락 주세요.
