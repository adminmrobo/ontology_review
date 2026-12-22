# 처음 만나는 온톨로지 (입문 1·2편) — 자연어 분석과 LLM 연구실 · 온톨로지 편

“우유가 든 걸 안 마시는데, 뭘 시키면 될까요?” 손님 질문 하나를 들고, 온톨로지를 처음부터 직접 만들어 보는 해설입니다. 코드와 수식을 몰라도 버튼만 눌러 따라올 수 있습니다.

- **1편** 카페 메뉴판으로 만드는 첫 온톨로지: https://adminmrobo.github.io/ontology_review/
- **2편** 메모가 지도가 되면 — 분야, 통로, 그리고 AI: https://adminmrobo.github.io/ontology_review/part2.html

![표지](assets/og-index.jpg)

## 1편에서 해 보는 것

| 단계 | 직접 해 보는 것 | 알게 되는 것 |
|---|---|---|
| ① 묶음 | 재료 8개를 세 묶음으로 나누기 | 이름이 아니라 정체로 나눈다 |
| ② 한 줄 | 세 조각을 골라 사실 한 줄 적기 | 모양은 컴퓨터가, 사실은 사람이 확인한다 |
| ③ 알아내기 | 줄을 켜고 끄며 답이 바뀌는 것 보기 | ‘없다’와 ‘모른다’는 다르다 |
| ③-2 확인서 | 결론을 몰래 바꾸고 어느 줄인지 잡아내기 | 잇는 과정은 확인할 수 있지만, 처음 적은 줄은 사람이 본다 |
| ④ AI 초안 | AI 초안 12줄 채점하기 | 틀린 한 줄이 답을 바꾼다 |
| ⑤ 읽기 | 같은 그림에 다섯 가지 질문 던지기 | 답은 그림이 아니라 목록이다 |
| 대결 | 정답표와 온톨로지의 줄 수 비교 | 작을 땐 표, 커지면 온톨로지 |
| 내 것 만들기 | 내 분야의 줄을 적고 점검하기 | CSV와 AI에게 부탁하는 글을 가져간다 |

## 2편에서 해 보는 것

| 자리 | 직접 해 보는 것 | 알게 되는 것 |
|---|---|---|
| 분야·관점·통로 | 세 부서의 우유가 한 점에서 만나는 그림, 통로 후보 네 쌍 가려내기, 실제 지도 차트 | 이름이 아니라 정체로 잇는다 |
| AI와 다섯 층 | 손님 상황을 고르고 필요한 점만 남기기 | AI에게는 지금 필요한 부분을 준다 |

단계마다 재생·멈춤·장면 고르기가 되는 움직이는 그림과 차트가 있습니다. 움직임 줄이기를 켠 기기에서는 완성된 장면만 보입니다.

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` · `part2.html` | 완성된 1편 · 2편(각각 한 파일, 외부 라이브러리 없음) |
| `docs/PLAN.md` | 1차년도 정리 분석, 2·3차년도 제안, 콘텐츠 기획안 |
| `docs/READER_TEST.md` | 처음 접하는 분께 읽혀 볼 때 쓰는 확인표 |
| `assets/img/` · `IMG_spec.md` | 치비 표지·장면 그림과 명세 |
| `kg/` | 편마다 지식 색인 원본(kg · refs · meta) |
| `src/`, `tools/build.py` | 페이지 원본과 합치는 스크립트 |

고칠 때는 `src/`를 고치고 `python3 tools/build.py`를 실행합니다.

## 같은 시리즈

- [분야별 온톨로지 지도](https://adminmrobo.github.io/ahnboat_lab_cover_status/ontology.html)
- [분야 원형 온톨로지 보기](https://adminmrobo.github.io/ahnboat_ontology_feed/layers/)
- [왜 지금 온톨로지인가](https://adminmrobo.github.io/ontology_trend_report/)
- [온톨로지를 VFX로 그리면](https://adminmrobo.github.io/ontology_kg_vfx/)
- [두 번째 뇌의 지도를 뜯어보면](https://adminmrobo.github.io/ontology_second_barin_os/)

글 · 안상선 ((주)M-Robo 대표, [www.ahnboat.xyz](https://www.ahnboat.xyz)) · 콘텐츠 CC BY-NC 4.0 · 연구실 캐릭터의 저작권은 안상선에게 있으며 허락 없이 쓸 수 없습니다.
