// supabase/functions/_shared/alert.ts
// 작성일: 2026-06-08 | 비인가 접근 탐지 시 Slack/Discord 웹훅으로 즉시 알림.
// 알림 수신 채널 변경: Supabase Secrets의 SLACK_WEBHOOK_URL 값을 변경.

const ALERT_EVENTS = new Set([
  'token_invalid', 'unauthorized_attempt', 'rate_limit_exceeded'
])
const WARN_EVENTS = new Set(['login_fail'])

export async function sendAlertIfNeeded(
  eventType: string,
  ip: string,
  userAgent: string,
  extra?: Record<string, unknown>
): Promise<void> {
  const webhookUrl = Deno.env.get('SLACK_WEBHOOK_URL')
  if (!webhookUrl) return

  const isImmediate = ALERT_EVENTS.has(eventType)
  const isWarn      = WARN_EVENTS.has(eventType)
  if (!isImmediate && !isWarn) return

  const emoji   = isImmediate ? '🚨' : '⚠️'
  const level   = isImmediate ? '위험' : '경고'
  const kstTime = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })

  const text = [
    `${emoji} [학원 시스템 보안 알림] ${level}`,
    `유형: ${eventType}`,
    `시각: ${kstTime} (KST)`,
    `IP:   ${ip}`,
    `기기: ${userAgent.slice(0, 80)}`,
    extra ? `상세: ${JSON.stringify(extra)}` : null,
    `→ Supabase 대시보드 admin_access_log 에서 상세 확인 가능`,
  ].filter(Boolean).join('\n')

  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).catch(() => {})
}
