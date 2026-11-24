# Overview

Molecule은 Atom이나 Primitive 둘에서 다섯을 엮은 작은 조합입니다. 같은 배열을 서로 다른 앱이 세 번 넘게 손으로 지어 온 것만 올라오고, 하는 일은 늘어놓기와 prop·id 잇기, 그리고 접근 가능한 이름을 말하는 것뿐입니다. 자기 모습은 없습니다 — 색 · 모서리 · 글자 역할 · 토큰을 하나도 새로 만들지 않습니다. 계층의 순서는 이렇습니다.

```text
Foundations → Primitives → Atoms → Molecules → Components
```

패키지가 공개하는 Molecule은 아래 표와 같고, 모두 실험 단계입니다.

Molecule 계층은 2026-10-08에 한 번 없앤 적이 있습니다. 정리 비용이 크고 Shape와 타이포그래피의 실제 쓰임 경계를 흐렸기 때문입니다. 이번 계층은 그 두 이유에 규칙으로 답합니다. Molecule은 자기 값이 없어 Shape와 타이포그래피를 흐릴 수 없고, 증거가 모인 부품만 들어옵니다.

## 규칙

**1. 들어오는 조건.** 서로 다른 두 앱 이상에서 세 번 이상 독립적으로 손으로 지은 것만 들어옵니다. 앱 이름과 경로와 개수를 CHANGELOG 항목의 커밋 본문에 적습니다. 앱 하나의 바람은 그 앱에 남깁니다.

[contract:molecules.layer.no-own-values]: #
**2. 자기 값이 없습니다.** Molecule의 `.css.ts`는 배치(display · grid와 flex 구조 · minmax · 줄임 · 정렬)만 `layered("components")`로 쓰고, 숫자와 길이는 `tokens`에서 가져옵니다. `tokens.color`는 읽지 않습니다. 면 · 선 · 잉크 · tone은 `Paint` · `Surface` · `Text` · `Icon` · `Button`의 prop과 `primitives/paint/recipes.css.ts`의 recipe에서 옵니다. 정말 새 색 class가 필요하면 Molecule이 아니라 그 파일에 더합니다. 새 토큰 · 모서리 · 글자 역할은 Foundation이나 Atom의 일이라 소유자에게 올립니다.

[contract:molecules.layer.imports]: #
**3. 한 방향으로만 import합니다.** Molecule은 `tokens`(배럴만), `internal`, `primitives`, `atoms`, 자기 폴더에서만 가져옵니다. 다른 Molecule이나 Component 하나를 가져오려면 그 부품의 문서가 말해야 합니다. Atom과 Primitive는 Molecule을 가져오지 않고, Component는 가져와도 됩니다.

**4. prop이 스타일 API입니다.** 순서는 Primitive · Atom의 prop을 그대로 건네고, 그다음 이름 있는 작은 축(`tone` · `size` · `orientation` · `layout` · `level`)입니다. tone은 `Status`에 `neutral`을 더한 것이고, 크기는 `CONTROL_SIZES`의 부분집합이거나 새 어휘 하나이지 새 사다리가 아닙니다. `style`은 없고, `className` · `data-testid`는 눈에 보이는 상자에, ref와 native 속성은 뜻을 가진 요소에 건넵니다.

**5. 만들지 않고 엮습니다.** 구조는 슬롯으로 받고, 링크는 `as`로 받으며(버튼 모양의 링크는 `<Button as={Link}>`), 버튼 안에 링크를 넣지 않고, 목록을 두 번째로 그리지 않고, 포커스 링과 눌림 모습을 새로 정하지 않습니다.

**6. 상태는 많아야 하나입니다.** 제어 · 비제어 값 하나를 `useControllableState`로 다룹니다. 데이터를 가져오지 않고, 이동하지 않고, 저장하지 않습니다.

[contract:molecules.layer.a11y]: #
**7. 접근성 계약이 부품의 일부입니다.** 모든 Molecule은 역할과 이름의 출처와 키보드 동작을 문서의 "접근성" 절에 적고, 그 계약 id로 시작하는 테스트를 가집니다. 부품이 스스로 말하는 문구는 `internal/messages.ts`의 목록(영어 · 한국어)에서 `useMessages()`로 읽고, `Dialog`의 `close`처럼 덮어쓰는 prop이 있습니다.

**8. 도메인이 없습니다.** 이름 · prop · 문서의 예 · Playground의 본문에 앱의 낱말(작업 · 파일 · 프린터 · 배포)을 쓰지 않습니다. 예는 한국어와 영어로 중립적인 자료를 씁니다.

**9. 이름은 평범한 명사입니다.** `Alert` · `Card` · `TextField` · `SearchField`는 쓰지 않습니다. 앞서 없앤 이름이고 `Paint` · `Surface` · `FormField`와 겹칩니다.

**10. 사이트가 직접 씁니다.** 사이트의 화면이 자기 Molecule을 씁니다.

**11. 졸업.** Molecule은 CHANGELOG에서 실험으로 시작합니다. 뒤의 앱 둘이 같은 덮어쓰기를 계속 넘기면 빠진 prop이고, roving이나 overlay 같은 동작을 모으기 시작하면 그 자리에서 키우지 않고 Component로 올립니다.

[contract:molecules.layer.inventory]: #
인벤토리의 모든 Molecule은 `.` entry에서 export되고, `INVENTORY.molecules`에 있으며, Playground 항목과 이 폴더의 문서 한 쪽과 하네스 케이스를 가집니다.

## 부품

| Molecule | 하는 일 | 문서 |
| --- | --- | --- |
| Notice | 톤 그림 · 글 · 행동을 옅은 면에 얹은 한 줄 안내 | [Notice](notice.md) |
| EmptyState | 비어 있을 때 그림 · 제목 · 설명 · 행동 하나를 가운데에 모아 보여 주는 안내 | [EmptyState](empty-state.md) |
| Stat | 이름표가 붙은 숫자 하나, 여럿은 `Stat.Group` | [Stat](stat.md) |
| DescriptionList | 이름과 값을 짝지어 읽기만 하는 기록 | [DescriptionList](description-list.md) |
| PageHeader | 되돌아가기 · 윗줄 · 제목 · 설명 · 메타 · 행동을 한 머리로 묶은 화면과 구역의 머리 | [PageHeader](page-header.md) |
| SettingRow | 이름(과 설명)이 앞에, 결정하는 컨트롤이 끝에 서는 한 줄, 그리고 줄들을 선으로 쌓는 `SettingRow.List` | [SettingRow](setting-row.md) |
| Pager | 이전 · 쪽 번호 · 다음을 고정된 번호 창으로 놓는 쪽 이동 | [Pager](pager.md) |
| Avatar | 이름의 머리글자나 그림을 컨트롤 크기의 정사각형에 담고, 넘치는 수를 칩 하나로 줄이는 `Avatar.Group` | [Avatar](avatar.md) |
| ConfirmDialog | `Dialog` 위에 서서 대기 · 실패 줄 · 위험 tone을 갖춘 예·아니오 확인 | [ConfirmDialog](confirm-dialog.md) |

## Molecule인가 Component인가

| 물음 | Molecule | Component |
| --- | --- | --- |
| `RovingFocus` · `Floating` · `Portal` · 타이머 · 대기열 · 컬렉션이 필요한가 | 아니오 | 예 |
| 하는 일이 늘어놓기와 배선뿐인가 | 예 | 아니오 |
| 포커스와 overlay 동작을 스스로 가지는가 | 아니오 | 예 |

경계에 놓이는 것은 Component를 엮는 Molecule입니다. 그런 부품은 자기 문서에서 어느 Component를 가져오는지 말합니다.

## Molecule인가, 앱에서 그냥 엮을 것인가

앱 하나가 두 번 쓰는 배열은 앱에서 엮습니다. 서로 다른 두 앱이 세 번 넘게 같은 배열을 지어 왔을 때 Molecule이 됩니다. 쓰다가 prop 하나가 모자라면 덮어쓰지 말고 그 prop을 요청합니다. 같은 덮어쓰기를 앱 둘이 넘기면 그것이 빠진 prop입니다.

## 말하는 문구

Molecule이 스스로 말하는 문구는 `PaperProvider`의 `locale`이 고르는 목록에서 오고, Provider의 `messages`로 키마다 덮습니다. 키는 [Primitives](../primitives/README.md#테마와-언어)에 있는 `PaperMessages`이고, Molecule에 쓰이는 것은 `notice*`(Notice) · `pager*`(Pager) · `avatarMore`(Avatar.Group) · `confirm*`(ConfirmDialog)입니다. `toast*`는 Component인 Toast의 문구라 그 문서 쪽에서 설명합니다. 자리 표시 `{page}` · `{count}`는 문자열만 채우는 `formatMessage`가 채웁니다. 부품마다 한 줄 덮어쓰는 prop을 둡니다(예: Notice의 `toneLabel`).
