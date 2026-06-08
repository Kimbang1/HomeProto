// src/data/courses.js
// 작성일: 2026-06-08
// ★★ 강좌 정보 수정 파일 ★★
// 이 파일만 수정하면 사이트의 강좌 내용이 바뀝니다.
// id(숫자)와 slug(영문)는 절대 변경하지 마세요. 나머지는 자유롭게 수정 가능합니다.

export const courses = [
  {
    id: 1,
    slug: 'computer',
    title: '컴퓨터 활용',
    tagline: '기초부터 실무까지',
    description: '엑셀, 한글, 인터넷 활용 등 업무에 필요한 컴퓨터 기초를 배웁니다.',
    schedule: '매주 월·수 오전 10:00 ~ 12:00',
    duration: '3개월',
    price: '00만원',
    highlights: ['국가자격증 취득 지원', '취업 연계'],
  },
  {
    id: 2,
    slug: 'figma',
    title: 'Figma UI/UX',
    tagline: '디자인 툴 완전 정복',
    description: 'Figma를 활용한 UI/UX 디자인 실무 과정입니다.',
    schedule: '매주 화·목 오후 2:00 ~ 5:00',
    duration: '3개월',
    price: '00만원',
    highlights: ['포트폴리오 제작', '현직 강사'],
  },
  {
    id: 3,
    slug: 'tax',
    title: '전산세무',
    tagline: '세무 자격증 완성반',
    description: '전산세무 1·2급 자격증 취득을 목표로 하는 집중 과정입니다.',
    schedule: '매주 월·수·금 오전 9:00 ~ 12:00',
    duration: '4개월',
    price: '00만원',
    highlights: ['자격증 취득 보장반', '실습 위주'],
  },
  {
    id: 4,
    slug: 'video',
    title: '영상반',
    tagline: '유튜브·SNS 영상 제작',
    description: '기획, 촬영, 편집까지 영상 제작 전 과정을 배웁니다.',
    schedule: '매주 화·목 오전 10:00 ~ 1:00',
    duration: '2개월',
    price: '00만원',
    highlights: ['장비 제공', '채널 운영 노하우'],
  },
]
