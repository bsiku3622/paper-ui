export type PaperMessages = {
  clear: string;
  showPassword: string;
  loading: string;
  close: string;
  noticeInfo: string;
  noticeSuccess: string;
  noticeWarning: string;
  noticeError: string;
  pagerLabel: string;
  pagerPrevious: string;
  pagerNext: string;
  pagerPage: string;
  avatarMore: string;
  confirmConfirm: string;
  confirmCancel: string;
  confirmFailed: string;
  toastRegion: string;
  toastDismiss: string;
};

export const MESSAGES = {
  en: {
    clear: "Clear",
    showPassword: "Show password",
    loading: "Loading",
    close: "Close",
    noticeInfo: "Information",
    noticeSuccess: "Success",
    noticeWarning: "Warning",
    noticeError: "Error",
    pagerLabel: "Pagination",
    pagerPrevious: "Previous page",
    pagerNext: "Next page",
    pagerPage: "Page {page}",
    avatarMore: "{count} more",
    confirmConfirm: "Confirm",
    confirmCancel: "Cancel",
    confirmFailed: "Something went wrong. Try again.",
    toastRegion: "Notifications",
    toastDismiss: "Dismiss",
  },
  ko: {
    clear: "지우기",
    showPassword: "비밀번호 보기",
    loading: "불러오는 중",
    close: "닫기",
    noticeInfo: "안내",
    noticeSuccess: "완료",
    noticeWarning: "주의",
    noticeError: "오류",
    pagerLabel: "쪽 이동",
    pagerPrevious: "이전 쪽",
    pagerNext: "다음 쪽",
    pagerPage: "{page}쪽",
    avatarMore: "외 {count}명",
    confirmConfirm: "확인",
    confirmCancel: "취소",
    confirmFailed: "문제가 생겼습니다. 다시 시도해 주세요.",
    toastRegion: "알림",
    toastDismiss: "닫기",
  },
} satisfies Record<string, PaperMessages>;

const catalogs: Record<string, PaperMessages> = MESSAGES;

export function resolveMessages(locale: string, overrides?: Partial<PaperMessages>): PaperMessages {
  const language = (locale.split(/[-_]/)[0] ?? "").toLowerCase();
  const catalog = { ...(catalogs[language] ?? MESSAGES.en) };
  for (const key of Object.keys(catalog) as Array<keyof PaperMessages>) {
    const override = overrides?.[key];
    if (override !== undefined) catalog[key] = override;
  }
  return catalog;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (token, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : token));
}
