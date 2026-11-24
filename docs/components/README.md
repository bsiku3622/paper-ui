# Overview

Component는 Atom과 Primitive를 엮어 한 가지 일을 끝내는 완성 부품입니다. Atom이 한 가지 역할의 컨트롤이라면 Component는 여럿이 함께 서야 뜻이 있는 것입니다. 항목 · 묶음 · 서랍이 한 계약으로 움직이는 사이드바, 격자와 팝업이 함께 움직이는 날짜 선택이 그렇습니다. 색 · 선 · 크기는 새로 만들지 않고 Foundations의 역할과 Atom의 축을 그대로 쓰며, 색은 `primitives/paint/`의 recipe에서만 빌립니다. 공개된 부품은 아래 표와 같습니다.
Component는 Atom과 Primitive를 엮어 한 가지 일을 끝내는 완성 부품입니다. Atom이 한 가지 역할의 컨트롤이라면 Component는 여럿이 함께 서야 뜻이 있는 것입니다. 항목 · 묶음 · 서랍이 한 계약으로 움직이는 사이드바, 격자와 팝업이 함께 움직이는 날짜 선택이 그렇습니다. 색 · 선 · 크기는 새로 만들지 않고 Foundations의 역할과 Atom의 축을 그대로 쓰며, 색은 `primitives/paint/`의 recipe에서만 빌립니다. 패키지는 지금 11개를 공개합니다.

| Component | 하는 일 | 문서 |
| --- | --- | --- |
| Sidebar | 넓은 화면에서는 레일, 좁은 화면에서는 서랍이 되는 내비게이션 | [Sidebar](sidebar.md) |
| Calendar | 한 달 격자에서 날짜 하나를 고름 | [Calendar · DatePicker](date-picker.md) |
| DatePicker | 입력 틀 모습의 단추가 Calendar를 팝업으로 엶 | [Calendar · DatePicker](date-picker.md) |
| RangeCalendar | 한 달 격자에서 기간(시작과 끝)을 고름 | [Calendar · DatePicker](date-picker.md#기간) |
| DateRangePicker | 입력 틀 모습의 단추가 RangeCalendar를 팝업으로 엶 | [Calendar · DatePicker](date-picker.md#기간) |
| Table | 네이티브 표 위에 밀도 · 숫자 열 · 선택 행 · 정렬 머리를 얹은 데이터 표 | [Table](table.md) |
| Panel | 제목 줄과 몸통을 가진, 접을 수 있는 카드 | [Panel](panel.md) |
| Dialog | 제목 · 설명 · 행동을 가진 모달 | [Dialog](dialog.md) |
| Tabs | 탭 줄과 그 아래 패널을 잇는 진짜 tablist | [Tabs](tabs.md) |
| Toolbar | 묶음으로 늘어놓은 버튼 줄. Tab 정지 하나, 방향키로 이동, 켜고 끄는 버튼 | [Toolbar](toolbar.md) |
| Toast | 바닥에 쌓였다가 저절로 사라지는 알림 줄. `useToast()`로 띄움, 읽어 주기 · 멈춤 · 되돌리기 행동 | [Toast](toast.md) |
| Menu | 버튼이 여는 행동 목록. 방향키 · Home · End · 글자 입력으로 이동, 켜고 끄는 항목, 묶음 제목, 나눔선 | [Menu](menu.md) |
| Tooltip | 컨트롤을 가리키거나 키보드로 닿으면 뜨는 짧은 글. `role="tooltip"`, 포커스를 가져가지 않음, 가리킨 뒤 열리는 시간 · Escape · 막힌 컨트롤 | [Tooltip](tooltip.md) |
