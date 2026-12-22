#!/usr/bin/env python3
"""src/ 의 본문·코드·지식 색인을 합쳐 index.html(1편)과 part2.html(2편)을 만든다.
사용: python3 tools/build.py [--sprites <fruitfly-lab-expressions 폴더>]
그림 폴더를 주면 src/sprites.json 을 새로 만들고, 주지 않으면 있는 것을 쓴다."""
import base64, io, json, re, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
S = R / "src"
rd = lambda n: (S / n).read_text(encoding="utf-8")
BASE = "https://adminmrobo.github.io/ontology_review/"
PARTS = {
 1: dict(file="index", page="index", body="body.txt", num="온톨로지 편 · 입문 1편", title="카페 메뉴판으로 만드는 첫 온톨로지", og="og-index.jpg", seealso="part2.html",
  about=["concept/ontology", "concept/triple", "concept/ontology-inference", "concept/knowledge-graph"],
  desc="“우유가 든 걸 안 마시는데 뭘 시키면 될까요?” 손님 질문 하나로 온톨로지를 처음부터 만들어 본다. 묶음 나누기, 한 줄 쓰기, 추론, AI 초안 채점, 그래프 읽기까지 코드 없이 버튼으로 따라오는 입문 1편.",
  example="카페의 메뉴·재료·레시피 메모, AI 초안 12줄, 대결의 줄 수 계산(메뉴 하나에 재료 3개 가정), 실습 상자의 설비 이름은 모두 설명을 위해 만든 것입니다. 실제 AI를 돌린 결과가 아닙니다.",
  link='다음 글: <a href="part2.html">2편 · 메모가 지도가 되면</a>'),
 2: dict(file="part2", page="part2", body="body2.txt", num="온톨로지 편 · 입문 2편", title="메모가 지도가 되면 — 분야, 통로, 그리고 AI", og="og-part2.jpg", seealso="index.html",
  about=["concept/ontology-field", "concept/ontology-passage", "concept/context-graph", "concept/procedural-graph"],
  desc="카페에 부서가 생기면 메모는 어떻게 이어질까? 분야·관점·통로를 움직이는 그림과 실제 연구실 데이터로 보고, 그 지도를 받은 AI가 지금 필요한 것만 골라 쓰는 모습까지 따라가는 입문 2편.",
  example="카페의 부서·메뉴·품절 상황과 통로 후보 네 쌍은 설명을 위해 만든 것입니다. 실제 AI를 돌린 결과가 아닙니다. 아홉 분야 차트와 관점 차트는 분야 원형 온톨로지 보기의 2026-12-23 데이터입니다.",
  link='앞 글: <a href="index.html">1편 · 카페 메뉴판으로 만드는 첫 온톨로지</a>'),
}
DATE = "2026-12-23"
WHO = {"doc": ("doctor", "박사"), "asst": ("haru", "조수 하루"), "fly": ("fruitfly", "초파리 연구원"), "robo": ("jupanbot", "주판봇")}

def big(m): return f'<div class="say" data-who="{m[1]}"><img class="who" data-s="{m[1]}_{m[2]}" alt="" aria-hidden="true"><div><b class="name">{WHO[m[1]][1]}</b><p>{m[3]}</p></div></div>'
def small(m): return f'<div class="who"><img data-s="{m[1]}_{m[2]}" alt="" aria-hidden="true"><p><b style="color:var(--c-asst)">조수</b> {m[3]}</p></div>'
def dress(name):
    body = rd(name)
    body = re.sub(r"^@@(\w+):(e\d\d)\|(.*)$", small, body, flags=re.M)
    return re.sub(r"^@(\w+):(e\d\d)\|(.*)$", big, body, flags=re.M)
usedkeys = lambda body: sorted(set(re.findall(r'data-s="(\w+_e\d\d)"', body)) | {"asst_e13", "robo_e14"})
BODY = {k: dress(v["body"]) for k, v in PARTS.items()}
keys = sorted(set(usedkeys(BODY[1])) | set(usedkeys(BODY[2])))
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
ALL = {n[0] for n in g["N"]}
for a, _, b, _ in g["E"]: assert a in ALL and b in ALL, (a, b)
P2 = {"#fields", "#next"}
def pagejs(part):
    """page.js 를 '/* ── 제목' 단위로 잘라, 그 편에 필요한 부분만 넣는다"""
    out = []
    for c in re.split(r"(?=^/\* ── )", rd("page.js"), flags=re.M):
        h = c.split("\n")[0]
        only1 = h.startswith(("/* ── 실험", "/* ── 대결", "/* ── 내 것")); only2 = h.startswith("/* ── 2편")
        if (part == 1 and only2) or (part == 2 and only1): continue
        out.append(c)
    return "".join(out)

for part, P in PARTS.items():
    TITLE, DESC, URL, body = P["title"], P["desc"], BASE + ("" if part == 1 else "part2.html"), BODY[part]
    own = P2 if part == 2 else {n[4] for n in g["N"]} - P2
    EE = [e for e in g["E"] if e[3] in own]
    need = {x for e in EE for x in (e[0], e[2])}
    # 다른 편에서 설명한 개념은 그 편의 자리로 이어 주지 못하므로, 이 편의 첫 자리(#start)에 '언급'으로 둔다
    NN = [n if n[4] in own else n[:4] + ("#start",) + n[5:] for n in g["N"] if n[4] in own or n[0] in need]
    RF = [r for r in g["REFS"] if r.get("part", 1) == part]
    fields = f'var FIELDS={rd("fields.json").strip()};\n' if part == 2 else ""
    L = "lab:"
    srcof = {s: r["id"] for r in RF for s in r["supports"]}
    nodes = []
    for i, t, ko, en, an, lv, d in NN:
        n = dict(id=L+i, type=t, label=dict(ko=ko, en=en), page=P["page"], anchor=an, level=lv, status="open" if t == "Question" else "known",
                 confidence="medium" if t == "Question" else "high", coverage="mentioned" if t == "Question" or an not in own else "explained", match=[], domain=["ai"], family="graph", definition=dict(ko=d))
        if i in srcof and an in own: n["source"] = [dict(ref=srcof[i], loc="")]
        nodes.append(n)
    edges = [dict(s=L+a, p=L+p, o=L+b, anchor=an, confidence="high") for a, p, b, an in EE]
    edges += [dict(s=L+s, p=L+"assertedIn", o=L+"work/"+r, anchor="#sum", confidence="high") for s, r in srcof.items()]
    for r in RF:
        nodes.append(dict(id=L+"work/"+r["id"], type="Work", label=dict(ko=r["title"], en=r["title"]), page=P["page"], anchor="#refs", level=1, status="known", confidence="high", coverage="mentioned", match=[], domain=["ai"], family="graph", definition=dict(ko=f'{r["container"]} ({r["y"]}).')))
    kg = dict(version="1.0", page=P["page"], nodes=nodes, edges=edges, topicLabels={})
    refs = []
    for r in RF:
        c = {k: r[k] for k in ("id", "type", "title", "author", "volume", "issue", "page", "URL") if k in r}
        c["issued"] = {"date-parts": [[r["y"]]]}; c["container-title"] = r["container"]; c["accessed"] = {"date-parts": [[2026, 12, 23]]}
        c["lab"] = dict(work=L+"work/"+r["id"], role="background", supports=[L+s for s in r["supports"]], locs=[], verified=dict(title=True, author=True, year=True, container=True, pages="page" in r, doi=False), checkedBy=r["by"], checkedSource="web")
        refs.append(c)
    meta = dict(title=TITLE, number=P["num"], series="자연어 분석과 LLM 연구실", about=[L+x for x in P["about"]], basedOn=[r["id"] for r in RF],
        educationalLevel="입문", creator=[dict(name="안상선", role="author")], contributor=[dict(name="AI 보조 제작", role="assistant")], date=DATE, version="2.1", language=["ko"], license="CC BY-NC 4.0", url=URL, registry="KG_00_registry 0.2",
        learningResourceType="explainer", seeAlso=BASE+P["seealso"], domain=["ai"], suggestedCitation=f"안상선 (2026). {TITLE}. 자연어 분석과 LLM 연구실 · {P["num"]}, v2.1.")
    (R/"kg"/P["page"]).mkdir(parents=True, exist_ok=True)
    for n, o in (("kg", kg), ("refs", refs), ("meta", meta)): (R/"kg"/P["page"]/f"{n}.json").write_text(json.dumps(o, ensure_ascii=False, indent=1), encoding="utf-8")
    ld = rd(f"kg-ld.{P['page']}.json") if (S/f"kg-ld.{P['page']}.json").exists() else "{}"
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    rl = "".join(f'<li>{", ".join(a["literal"] if "literal" in a else a["family"]+", "+"".join(p[0]+"." for p in a["given"].split()) for a in r["author"])} ({r["y"]}). {r["title"]}. {r["container"]}{", "+r["volume"]+"("+r["issue"]+"), "+r["page"].replace("-","–") if "volume" in r else ""}. <a href="{r["URL"]}">원문 보기</a></li>' for r in RF)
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
<meta property="og:image" content="{BASE}assets/{P["og"]}">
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
<p><b>예시값·설명용 모형인 것:</b> {P["example"]}</p>
<p><b>출처</b></p>
<ol>{rl}</ol>
<p>{P["link"]} · 같은 시리즈: <a href="https://adminmrobo.github.io/ontology_trend_report/">왜 지금 온톨로지인가</a> · <a href="https://adminmrobo.github.io/ontology_kg_vfx/">온톨로지를 VFX로 그리면</a> · <a href="https://adminmrobo.github.io/ontology_second_barin_os/">두 번째 뇌의 지도를 뜯어보면</a> · 표지와 장면 그림은 AI 이미지 도구로 만들고 사람이 골랐습니다 · 연구실 캐릭터: <a href="https://github.com/adminmrobo/fruitfly-lab-expressions">fruitfly-lab-expressions</a></p>
</div></footer>
<script>var SPRITE={j({k: spr[k] for k in usedkeys(body)})};
[].forEach.call(document.querySelectorAll('img[data-s]'),function(i){{i.src=SPRITE[i.dataset.s];}});</script>
<script>window.PART={part};\n{rd("lab.js")}</script>
<!-- lab-kg:script -->
<script>{rd("kgx.js")}</script>
<!-- /lab-kg:script -->
<script>{pagejs(part)}</script>
<script>{fields}{rd("anim.js")}</script>
</body>
</html>
'''
    (R/(P["file"]+".html")).write_text(html, encoding="utf-8")
    print(P["file"]+".html", len(html)//1024, "KB · 노드", len(nodes), "· 관계", len(edges), "· 그림", len(usedkeys(body)))
