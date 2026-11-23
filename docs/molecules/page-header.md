# PageHeader

PageHeader는 화면의 머리입니다. 선택적인 되돌아가기와 윗줄(eyebrow), 제목, 한 줄 설명, 메타 줄, 그리고 끝에 놓이는 화면 전체의 행동으로 이루어지고, 손으로 지어 온 페이지 제목 줄과 구역 제목 줄을 대신합니다. `level="section"`은 같은 부품을 한 단계 낮춘 것입니다. 레이아웃과 배선만 하고 자기 모습은 없습니다 — 글자 역할과 잉크는 `Text`가 정합니다.

## 언제 쓰는가

- 면 안의 머리는 [Panel](../components/panel.md)입니다. `Panel`의 머리는 면 안에 앉고, `PageHeader level="section"`은 바탕 위에 앉습니다.
- 사이트 자체의 쪽 머리는 이 부품이 아닙니다. 사이트의 `PageHeader`는 자기 크기와 배지를 가진 사이트의 조각입니다.
- 이동 경로(breadcrumb)는 부품이 아닙니다. 윗줄 `eyebrow`가 그 자리이고, 무엇을 넣을지는 앱이 정합니다.
- 제목 아래의 탭, 붙어 다니는 머리, `display` 크기는 넣지 않았습니다.

## prop

| prop | 값 | 기본값 |
| --- | --- | --- |
| `title` | 제목 (필수) | |
| `description` | 제목 아래 한 줄. `body`, secondary | 없음 |
| `eyebrow` | 제목 위의 한 줄. `caption`, secondary | 없음 |
| `meta` | 설명 아래 줄(배지 · 시각). `caption`, secondary | 없음 |
| `actions` | 화면의 버튼들. 끝에 놓이고, 좁으면 왼쪽 덩어리 아래로 내려옵니다 | 없음 |
| `back` | 맨 위 칸. 보통 `<Button as={Link} variant="ghost" size="xs" shape="rounded">` | 없음 |
| `level` | `page` · `section` (`HEADER_LEVELS`) | `page` |
| `titleAs` | `h1`~`h6` · `p` · `div` | `page`는 `h1`, `section`은 `h2` |
| `className` · `data-testid` | 뿌리로 | 없음 |

```tsx
import { Button, Inline, PageHeader } from "@studio-baeks/paper-ui";

export function Library() {
  return (
    <PageHeader
      back={<Button as="a" href="/" variant="ghost" size="xs" shape="rounded">홈</Button>}
      eyebrow="보관함"
      title="모아 둔 글"
      description="지금까지 모아 둔 글을 한 곳에서 봅니다."
      meta={<span>오늘 갱신</span>}
      actions={<Inline gap="sm"><Button variant="hairline" shape="rounded">내보내기</Button><Button shape="rounded">새로 만들기</Button></Inline>}
    />
  );
}
```

## 모습

[contract:molecules.page-header.levels]: #
`page`는 제목을 `title` 역할(24, 600)로, `section`은 `heading` 역할(20, 600)로 그립니다. 모든 제목 역할이 600이라 `display` 크기는 없습니다. 설명은 `body`이고 secondary입니다(`lead`는 읽는 글의 것입니다). 윗줄과 메타는 `caption`이고 secondary입니다. 뿌리는 `page`에서 `header`, `section`에서 `div`이고, 어느 쪽도 landmark role을 따로 달지 않습니다.

[contract:molecules.page-header.order]: #
DOM 순서가 읽는 순서입니다. 되돌아가기, 윗줄, 제목, 설명, 메타, 그다음 행동입니다. 행동이 끝에 앉는 것은 배치가 하는 일이라 탭 순서는 되돌아가기에서 행동으로 이어집니다. 주지 않은 칸은 그리지 않습니다.

[contract:molecules.page-header.narrow]: #
`md` 이하에서는 행동이 왼쪽 덩어리 아래 줄로 내려오고, 옆으로 스크롤이 생기지 않습니다. `Panel`의 머리와 같은 `narrow` 조건을 씁니다.

[contract:molecules.page-header.targets]: #
ref와 native 속성(`id` · `lang` · `aria-*` 등)은 뿌리로 가고, `className`과 `data-testid`도 같은 뿌리로 갑니다. 뿌리가 눈에 보이는 상자이면서 뜻을 가진 요소입니다.

## 접근성

[contract:molecules.page-header.heading]: #
제목 요소는 정확히 하나이고, `titleAs`가 정합니다. 시각 크기는 `level`이, 문서의 개요는 `titleAs`가 정해 둘이 따로 움직입니다. 한 쪽에 `page` 머리 하나와 여러 `section` 머리를 두면 `h1`과 `h2`가 되고, 같은 쪽의 다른 단계는 `titleAs`로 맞춥니다. `back`은 앱의 링크이고 부품이 링크를 만들지 않습니다. 이름은 제목 글에서 오고 키보드 동작은 `back`과 `actions`에 든 컨트롤의 것입니다.

## 넣지 않은 것

이동 경로 부품(`eyebrow`가 그 자리), 제목 아래 탭, 붙어 다니는 모드, `display` 크기는 넣지 않았습니다.
