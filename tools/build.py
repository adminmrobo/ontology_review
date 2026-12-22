#!/usr/bin/env python3
"""src/ 의 본문·코드·지식 색인을 합쳐 index.html 한 파일을 만든다.
사용: python3 tools/build.py [--sprites <fruitfly-lab-expressions 폴더>]
그림 폴더를 주면 src/sprites.json 을 새로 만들고, 주지 않으면 있는 것을 쓴다."""
import base64, io, json, re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
S = R / "src"
rd = lambda n: (S / n).read_text(encoding="utf-8")
URL = "https://adminmrobo.github.io/ontology_review/"
TITLE = "카페 메뉴판으로 만드는 첫 온톨로지"
DESC = "“우유가 든 걸 안 마시는데 뭘 시키면 될까요?” 손님 질문 하나로 온톨로지를 처음부터 만들어 본다. 묶음 나누기, 한 줄 쓰기, 추론, AI 초안 채점, 그래프 읽기까지 코드 없이 버튼으로 따라오는 입문 해설."
DATE = "2026-12-23"
WHO = {"doc": ("doctor", "박사"), "asst": ("haru", "조수 하루"), "fly": ("fruitfly", "초파리 연구원"), "robo": ("jupanbot", "주판봇")}

body = rd("body.txt")
def big(m): return f'<div class="say" data-who="{m[1]}"><img class="who" data-s="{m[1]}_{m[2]}" alt="" aria-hidden="true"><div><b class="name">{WHO[m[1]][1]}</b><p>{m[3]}</p></div></div>'
def small(m): return f'<div class="who"><img data-s="{m[1]}_{m[2]}" alt="" aria-hidden="true"><p><b style="color:var(--c-asst)">조수</b> {m[3]}</p></div>'
body = re.sub(r"^@@(\w+):(e\d\d)\|(.*)$", small, body, flags=re.M)
body = re.sub(r"^@(\w+):(e\d\d)\|(.*)$", big, body, flags=re.M)

keys = sorted(set(re.findall(r'data-s="(\w+_e\d\d)"', body)) | {"asst_e13", "robo_e14"})
if "--sprites" in sys.argv:
    from PIL import Image
    src = pathlib.Path(sys.argv[sys.argv.index("--sprites") + 1]) / "images"
    out = {}
    for k in keys:
        who, e = k.split("_")
        f = next((src / WHO[who][0]).glob(e.upper() + "_*.png"))
        im = Image.open(f).convert("RGBA"); im.thumbnail((192, 192), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, "WEBP", quality=82, method=6)
        out[k] = "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
    (S / "sprites.json").write_text(json.dumps(out), encoding="utf-8")
spr = json.loads(rd("sprites.json"))
assert all(k in spr for k in keys), "빠진 그림: " + str([k for k in keys if k not in spr])

g = {}; exec(rd("kg.py"), g)
L = "lab:"
ids = {n[0] for n in g["N"]}
for a, _, b, _ in g["E"]: assert a in ids and b in ids, (a, b)
srcof = {s: r["id"] for r in g["REFS"] for s in r["supports"]}
nodes = []
for i, t, ko, en, an, lv, d in g["N"]:
    n = dict(id=L+i, type=t, label=dict(ko=ko, en=en), page="index", anchor=an, level=lv, status="open" if t == "Question" else "known",
             confidence="medium" if t == "Question" else "high", coverage="mentioned" if t == "Question" else "explained", match=[], domain=["ai"], family="graph", definition=dict(ko=d))
    if i in srcof: n["source"] = [dict(ref=srcof[i], loc="")]
    nodes.append(n)
edges = [dict(s=L+a, p=L+p, o=L+b, anchor=an, confidence="high") for a, p, b, an in g["E"]]
edges += [dict(s=L+s, p=L+"assertedIn", o=L+"work/"+r, anchor="#sum", confidence="high") for s, r in srcof.items()]
for r in g["REFS"]:
    nodes.append(dict(id=L+"work/"+r["id"], type="Work", label=dict(ko=r["title"], en=r["title"]), page="index", anchor="#refs", level=1, status="known", confidence="high", coverage="mentioned", match=[], domain=["ai"], family="graph", definition=dict(ko=f'{r["container"]} ({r["y"]}).')))
kg = dict(version="1.0", page="index", nodes=nodes, edges=edges, topicLabels={})
refs = []
for r in g["REFS"]:
    c = {k: r[k] for k in ("id", "type", "title", "author", "volume", "issue", "page", "URL") if k in r}
    c["issued"] = {"date-parts": [[r["y"]]]}; c["container-title"] = r["container"]; c["accessed"] = {"date-parts": [[2026, 12, 23]]}
    c["lab"] = dict(work=L+"work/"+r["id"], role="background", supports=[L+s for s in r["supports"]], locs=[], verified=dict(title=True, author=True, year=True, container=True, pages="page" in r, doi=False), checkedBy=r["by"], checkedSource="web")
    refs.append(c)
meta = dict(title=TITLE, number="온톨로지 편 · 입문", series="자연어 분석과 LLM 연구실", about=[L+"concept/ontology", L+"concept/triple", L+"concept/ontology-inference", L+"concept/knowledge-graph"], basedOn=[r["id"] for r in g["REFS"]],
    educationalLevel="입문", creator=[dict(name="안상선", role="author")], contributor=[dict(name="AI 보조 제작", role="assistant")], date=DATE, version="1.3", language=["ko"], license="CC BY-NC 4.0", url=URL, registry="KG_00_registry 0.2",
    learningResourceType="explainer", seeAlso="https://adminmrobo.github.io/ontology_kg_vfx/", domain=["ai"], suggestedCitation=f"안상선 (2026). {TITLE}. 자연어 분석과 LLM 연구실 · 온톨로지 편, v1.3.")
(R/"kg").mkdir(exist_ok=True)
for n, o in (("kg", kg), ("refs", refs), ("meta", meta)): (R/"kg"/f"{n}.json").write_text(json.dumps(o, ensure_ascii=False, indent=1), encoding="utf-8")
ld = rd("kg-ld.json") if (S/"kg-ld.json").exists() else "{}"
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

rl = "".join(f'<li>{", ".join(a["family"]+", "+"".join(p[0]+"." for p in a["given"].split()) for a in r["author"])} ({r["y"]}). {r["title"]}. {r["container"]}{", "+r["volume"]+"("+r["issue"]+"), "+r["page"].replace("-","–") if "volume" in r else ""}. <a href="{r["URL"]}">원문 보기</a></li>' for r in g["REFS"])
html = f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<title>{TITLE} · 자연어 분석과 LLM 연구실</title>
<meta name="description" content="{DESC}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{URL}assets/og-index.jpg">
<meta property="og:url" content="{URL}">
<meta property="og:type" content="article">
<meta name="ahnboat:skill" content="ai-lab-explainer-plain 1.6">
<style>
{rd("base.css")}{rd("extra.css")}</style>
<!-- lab-kg:head -->
<meta name="citation_title" content="{TITLE}">
<meta name="dc.title" content="{TITLE}">
<meta name="dc.date" content="{DATE}">
<meta name="dc.language" content="ko">
<meta name="dc.type" content="InteractiveResource">
<meta name="citation_author" content="안상선">
<meta name="dcterms.isPartOf" content="자연어 분석과 LLM 연구실">
<!-- /lab-kg:head -->
{rd("pxfix.html")}
</head>
<body>
{body}
<!-- lab-kg:body -->
<section class="kgx kgx-sec" id="kg"><div class="kgx-wrap">
<h2>지식 색인 — 이 페이지에서 찾아보기</h2>
<p class="kgx-sub">이 페이지에 나온 개념, 방법, 주장, 한계, 열린 질문을 한곳에 모았다. 검색하고, 항목을 눌러 이웃 관계를 보고, "설명 보러 가기"로 본문에 돌아간다. 이 색인도 작은 온톨로지다.</p>
<div id="kg-mount"></div>
</div></section>
<section class="kgx kgx-sec" id="export"><div class="kgx-wrap">
<h2>온톨로지·서지 꾸러미 — 이 페이지의 지식을 가져가기</h2>
<p class="kgx-sub">지식 색인을 출처와 함께 파일로 내려받는다. Zotero(BibTeX·RIS), Protégé(Turtle), Neo4j·Gephi(CSV), 여러 페이지 합치기(kg.json)에 쓴다.</p>
<div id="export-mount"></div>
</div></section>
<script type="application/json" id="kg-raw">{j(kg)}</script>
<script type="application/ld+json" id="kg-ld">{ld}</script>
<script type="application/json" id="refs-csl">{j(refs)}</script>
<script type="application/json" id="page-meta">{j(meta)}</script>
<!-- /lab-kg:body -->
<footer id="refs"><div class="wrap">
<p><b>글 · 안상선 (<a href="https://www.ahnboat.xyz">www.ahnboat.xyz</a>) · (주)M-Robo 대표</b> · 자연어 분석과 LLM 연구실 · 온톨로지 편 · {DATE} · CC BY-NC 4.0</p>
<p><b>예시값·설명용 모형인 것:</b> 카페의 메뉴·재료·레시피 메모, AI 초안 12줄, 대결의 줄 수 계산(메뉴 하나에 재료 3개 가정), 실습 상자의 설비 이름은 모두 설명을 위해 만든 것입니다. 실제 AI를 돌린 결과가 아닙니다.</p>
<p><b>출처</b></p>
<ol>{rl}</ol>
<p>같은 시리즈: <a href="https://adminmrobo.github.io/ontology_trend_report/">왜 지금 온톨로지인가</a> · <a href="https://adminmrobo.github.io/ontology_kg_vfx/">온톨로지를 VFX로 그리면</a> · <a href="https://adminmrobo.github.io/ontology_second_barin_os/">두 번째 뇌의 지도를 뜯어보면</a> · 그림의 연구실 캐릭터: <a href="https://github.com/adminmrobo/fruitfly-lab-expressions">fruitfly-lab-expressions</a></p>
</div></footer>
<script>var SPRITE={j({k: spr[k] for k in keys})};
[].forEach.call(document.querySelectorAll('img[data-s]'),function(i){{i.src=SPRITE[i.dataset.s];}});</script>
<script>{rd("lab.js")}</script>
<!-- lab-kg:script -->
<script>{rd("kgx.js")}</script>
<!-- /lab-kg:script -->
<script>{rd("page.js")}</script>
<script>var FIELDS={rd("fields.json").strip()};
{rd("anim.js")}</script>
</body>
</html>
'''
(R/"index.html").write_text(html, encoding="utf-8")
print("index.html", len(html)//1024, "KB · 노드", len(nodes), "· 관계", len(edges), "· 그림", len(keys))
