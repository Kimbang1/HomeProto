// google-apps-script/sheets-webhook.gs
// 작성일: 2026-06-08
// Google Apps Script 웹 앱. Edge Function에서 POST 요청을 받아 Sheets에 기록.
// 배포 방법: Google Apps Script → 배포 → 웹 앱 → 액세스: 모든 사용자
// WEBHOOK_SECRET: 스크립트 속성(파일 > 프로젝트 속성)에 설정.

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID'  // ← 실제 ID로 교체
const COURSE_SHEET_MAP = { 1: '컴퓨터활용', 2: 'FigmaUIUX', 3: '전산세무', 4: '영상반' }

function doPost(e) {
  const secret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET')
  const reqSecret = e.parameter.secret || (e.postData && JSON.parse(e.postData.contents || '{}').secret)
  if (reqSecret !== secret) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'unauthorized' }))
      .setMimeType(ContentService.MimeType.JSON)
  }

  const data = JSON.parse(e.postData.contents)
  const sheetName = COURSE_SHEET_MAP[data.course_id] || '기타'
  const ss    = SpreadsheetApp.openById(SPREADSHEET_ID)
  let sheet   = ss.getSheetByName(sheetName)

  if (!sheet) {
    sheet = ss.insertSheet(sheetName)
    sheet.appendRow(['신청ID','신청일시','이름','생년월일','성별','전화번호','주거지','병역','국민취업','근로여부','지원동기'])
  }

  sheet.appendRow([
    data.id,
    new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
    data.name,
    data.birth_date,
    data.gender,
    data.phone,
    data.address,
    data.military || '',
    data.national_employment ? 'O' : 'X',
    data.employment_hours,
    data.motivation || '',
  ])

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON)
}
