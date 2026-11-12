# -*- coding: utf-8 -*-
"""
把已有采集产物导入「政策库」，生成索引、变更日志和周报草稿。

用法：
    python 政策库/00_工具/import_existing.py

来源：
    macro-policy-2026      20 份宏观原文 + 5 份解读
    policy-2026/02_产业政策 8 份产业原文（部委 / 上海 / 徐汇）

说明：这是一次性导入脚本，源目录在临时区；临时区清理后仍可用，
因为内容已经复制进政策库。后续采集请直接写政策库并重建索引。

只复制，不修改原始采集目录。
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

LIB = Path(__file__).resolve().parents[1]
MACRO = Path(r"C:\Users\张桂铭\AppData\Local\Temp\opencode\macro-policy-2026")
INDUSTRY = Path(r"C:\Users\张桂铭\AppData\Local\Temp\opencode\policy-2026\02_产业政策")
TODAY = date.today().isoformat()

LEVEL_FOLDER = {
    "国家": "01_国家宏观",
    "部委": "02_部委产业",
    "上海": "03_上海市",
    "区级园区": "04_区级园区",
}
LEVEL_CODE = {
    "国家": "CN",
    "部委": "MIN",
    "上海": "SH",
    "区级园区": "DIST",
    "报告": "RPT",
}

THEME_RULES = [
    (("具身智能", "人形机器人", "机器人"), "具身智能"),
    (("人工智能", "智能体", "大模型", "世界模型", "VLA"), "人工智能"),
    (("数据", "数据集", "数据要素"), "数据要素"),
    (("算力", "芯片", "终端", "端侧"), "算力/端侧"),
    (("规划", "纲要", "十五五"), "规划"),
    (("财政", "预算", "金融", "货币"), "财政金融"),
    (("标准", "计量", "质量"), "标准"),
    (("网信", "网络安全", "信息化"), "网信"),
    (("科技", "研发", "创新"), "科技创新"),
    (("产业", "工业", "制造业"), "产业"),
    (("消费", "就业", "民生"), "民生"),
]

BUSINESS_RULES = [
    (("大脑", "世界模型", "VLA", "智能体"), "大脑/世界模型"),
    (("本体", "机器人", "灵巧手", "关节"), "本体"),
    (("端侧", "终端", "芯片", "模组"), "端侧"),
    (("数据", "数据集"), "数据"),
    (("场景", "应用", "示范", "试点"), "场景"),
]


def clean_text(value: str) -> str:
    value = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", value or "")
    value = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", value)
    value = re.sub(r"<[^>]+>", " ", value)
    value = re.sub(r"[#>*_`~]+", " ", value)
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def first_paragraph(text: str, title: str = "") -> str:
    text = re.sub(r"^---.*?---", "", text, flags=re.S)
    title_clean = clean_text(title)
    for line in text.splitlines():
        line = re.sub(r"^#+\s*", "", line.strip())
        line = clean_text(line)
        if title_clean and line.startswith(title_clean):
            line = line[len(title_clean):].strip(" ：:。")
        if "：" in line:
            head, tail = line.split("：", 1)
            tail = tail.strip()
            if len(tail) >= 40:
                line = tail
            elif line.endswith(("：", ":")):
                continue
        if re.match(r"^(各省|各市|各区|各有关部门|各有关单位|各相关单位|国务院各)", line) and len(line) < 110:
            continue
        if len(line) >= 40 and not line.startswith(("来源", "发布时间", "原文", "附件")):
            return line
    return clean_text(text)


def meta_description(meta: dict) -> str:
    for item in meta.get("metas", []) or []:
        name = str(item.get("name", "")).lower()
        content = item.get("content") or ""
        if name == "description" and content:
            return clean_text(content)
    for key in ("description", "summary", "note"):
        if meta.get(key):
            return clean_text(meta[key])
    return ""


def doc_number(title: str, text: str) -> str:
    sample = f"{title}\n{text[:6000]}"
    for pattern in (
        r"([\u4e00-\u9fa5]{1,12}〔\d{4}〕\d+号)",
        r"([\u4e00-\u9fa5]{1,12}\[\d{4}\]\d+号)",
        r"([\u4e00-\u9fa5]{1,12}〔\d{4}〕第?\d+号)",
    ):
        match = re.search(pattern, sample)
        if match:
            return match.group(1)
    return ""


def pick_rules(text: str, rules, limit: int = 2):
    found = []
    for keywords, label in rules:
        if any(keyword in text for keyword in keywords) and label not in found:
            found.append(label)
    return found[:limit]


def industry_level(meta: dict) -> str:
    source = str(meta.get("source", ""))
    title = str(meta.get("title", ""))
    if "徐汇" in source or "徐汇" in title:
        return "区级园区"
    if source.startswith("上海市") or "上海市政府" in source or "上海市" in source:
        return "上海"
    return "部委"


def industry_type(meta: dict) -> str:
    doc_type = str(meta.get("doc_type", ""))
    title = str(meta.get("title", ""))
    if "申报" in doc_type or "申报" in title:
        return "申报"
    return "原文"


def source_docs():
    for folder in sorted((MACRO / "01_原文").iterdir()):
        if folder.is_dir() and (folder / "meta.json").exists():
            yield folder, "国家", "原文"
    for folder in sorted((MACRO / "02_解读").iterdir()):
        if folder.is_dir() and (folder / "meta.json").exists():
            yield folder, "国家", "解读"
    for folder in sorted((INDUSTRY / "01_原文").iterdir()):
        if folder.is_dir() and (folder / "meta.json").exists():
            meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
            yield folder, industry_level(meta), industry_type(meta)


def main() -> None:
    documents = []
    for folder, level, doc_type in source_docs():
        meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
        content = (folder / "text.md").read_text(encoding="utf-8", errors="replace")
        title = clean_text(str(meta.get("title") or folder.name))
        issuer = clean_text(str(meta.get("source") or "未知"))
        publish_date = str(meta.get("publish_date") or "")
        source_url = str(meta.get("url") or "")
        content_hash = str(meta.get("content_hash") or hashlib.sha256(content.encode("utf-8")).hexdigest())
        subtype = clean_text(str(meta.get("doc_type") or ""))
        description = meta_description(meta)
        if description and (description == title or description.startswith(title[:40])):
            description = ""
        summary = description or first_paragraph(content, title)
        if len(summary) > 220:
            summary = summary[:220].rstrip() + "…"
        theme = pick_rules(f"{title} {content[:8000]}", THEME_RULES)
        business = pick_rules(f"{title} {content[:8000]}", BUSINESS_RULES)
        number = doc_number(title, content)
        year = publish_date[:4] if re.match(r"\d{4}", publish_date) else "2026"
        code = LEVEL_CODE.get(level, "DOC")
        doc_id = f"{code}-{year}-{content_hash[:8]}"

        dest = LIB / LEVEL_FOLDER[level] / doc_type / folder.name
        dest.mkdir(parents=True, exist_ok=True)
        shutil.copy2(folder / "text.md", dest / "content.md")
        shutil.copy2(folder / "meta.json", dest / "meta.json")
        for source_name, dest_name in (("raw.html", "original.html"), ("raw.pdf", "original.pdf")):
            if (folder / source_name).exists():
                shutil.copy2(folder / source_name, dest / dest_name)

        relative_content = (dest / "content.md").relative_to(LIB).as_posix()
        original = dest / "original.html"
        if not original.exists():
            original = dest / "original.pdf"
        relative_original = original.relative_to(LIB).as_posix() if original.exists() else ""

        priority = 5 if doc_type == "申报" else 4 if level in ("国家", "部委") and doc_type == "原文" else 3 if level == "上海" else 2 if doc_type == "解读" else 1
        status = "已读" if doc_type == "解读" else "待研判"

        documents.append(
            {
                "doc_id": doc_id,
                "title": title,
                "issuer": issuer,
                "doc_number": number,
                "level": level,
                "type": doc_type,
                "subtype": subtype,
                "theme": theme or ["综合"],
                "business_line": business,
                "publish_date": publish_date,
                "effective_date": "",
                "deadline": "",
                "status": status,
                "priority": priority,
                "summary": summary,
                "source_url": source_url,
                "folder": dest.relative_to(LIB).as_posix(),
                "path": relative_content,
                "original_path": relative_original,
                "hash": content_hash,
                "version": "v1",
                "first_seen": publish_date or TODAY,
                "imported_at": TODAY,
                "updated_at": TODAY,
            }
        )

    documents.sort(key=lambda item: (item["publish_date"], item["priority"]), reverse=True)

    # 生成一份周报草稿，便于报告 Tab 有内容可看
    week_year, week_no, _ = date.today().isocalendar()
    period = f"{week_year}-W{week_no:02d}"
    report_rel = f"06_报告输出/周报/{period}_政策监测周报.md"
    report_path = LIB / report_rel
    report_path.parent.mkdir(parents=True, exist_ok=True)
    highlights = [item for item in documents if item["type"] != "解读"][:3]
    lines = [
        "---",
        f"doc_id: RPT-{period}",
        f"title: 政策监测周报（{period}）",
        "type: 报告",
        "report_type: 周报",
        f"period: {period}",
        "status: 草稿",
        f"updated_at: {TODAY}",
        "---",
        "",
        f"# 政策监测周报（{period}）",
        "",
        "> 草稿：由工作台根据政策库生成，判断和报送口径待补充。",
        "",
        "## 一、本周信号",
        "",
    ]
    for index, item in enumerate(highlights, 1):
        lines.append(f"{index}. **{item['title']}**（{item['issuer']}，{item['publish_date']}）")
        lines.append(f"   - {item['summary']}")
        lines.append(f"   - 原文：{item['source_url']}")
    lines += [
        "",
        "## 二、增量",
        "",
        f"- 当前政策库共 {len(documents)} 条；本周重点 {len(highlights)} 条。",
        "- 新增 / 修订 / 废止明细见 `政策库/00_索引/changes.csv`。",
        "",
        "## 三、下周动作",
        "",
        "- [ ] 补齐重点政策的判断和下一步动作",
        "- [ ] 核对申报窗口和截止日期",
        "- [ ] 更新政策库索引",
        "",
    ]
    report_path.write_text("\n".join(lines), encoding="utf-8")
    documents.append(
        {
            "doc_id": f"RPT-{period}",
            "title": f"政策监测周报（{period}）",
            "issuer": "内部",
            "doc_number": "",
            "level": "报告",
            "type": "报告",
            "subtype": "周报",
            "theme": ["政策监测"],
            "business_line": [],
            "publish_date": TODAY,
            "effective_date": "",
            "deadline": "",
            "status": "草稿",
            "priority": 5,
            "summary": f"本周政策监测周报草稿，汇总 {len(highlights)} 条重点。",
            "source_url": "",
            "folder": "06_报告输出/周报",
            "path": report_rel,
            "original_path": "",
            "hash": "",
            "version": "v1",
            "first_seen": TODAY,
            "imported_at": TODAY,
            "updated_at": TODAY,
        }
    )

    index = {
        "schema": 1,
        "generated_at": TODAY,
        "library_root": "政策库",
        "documents": documents,
    }
    (LIB / "00_索引" / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")

    annotations_path = LIB / "00_索引" / "annotations.json"
    if not annotations_path.exists():
        annotations_path.write_text(
            json.dumps({"schema": 1, "updated_at": TODAY, "items": {}}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    with (LIB / "00_索引" / "changes.csv").open("w", encoding="utf-8", newline="") as handle:
        handle.write("doc_id,change_type,changed_at,summary,old_hash,new_hash\n")
        for item in documents:
            if item["type"] == "报告":
                continue
            summary = item["summary"].replace('"', '""')[:120]
            handle.write(f'{item["doc_id"]},new,{item["first_seen"]},"{summary}",,{item["hash"]}\n')

    old_sources = Path(r"D:\moushen\政府事务\2026-11-政策监测工作台\01_信源配置\sources.yaml")
    sources_path = LIB / "00_索引" / "sources.yaml"
    if old_sources.exists():
        shutil.copy2(old_sources, sources_path)
    elif not sources_path.exists():
        sources_path.write_text("# 政策库信源配置\n# 格式与旧工作台 sources.yaml 保持一致\n", encoding="utf-8")

    readme = """# 政策库

> 本目录是政府事务的本地政策资产库。原文、新闻、解读、数据、报告都在这里；
> 工作台只读 `00_索引/index.json`，不直接遍历文件夹。

## 目录

- `00_索引/`：`index.json`（工作台读）、`annotations.json`（摘要/判断/状态）、`changes.csv`（增量）、`sources.yaml`（信源）
- `01_国家宏观/`：国家宏观原文、解读
- `02_部委产业/`：部委产业政策、申报
- `03_上海市/`：上海市政策、申报
- `04_区级园区/`：区级/园区政策、申报
- `05_研究支持/`：行业、竞品、数据
- `06_报告输出/`：周报、月报、专题、向上简报
- `99_归档/`：旧版、失效、备份

## 规则

- 一份文档一个文件夹：`content.md`（正文）、`meta.json`（元数据）、`original.html`/`original.pdf`（原件）。
- 文件名：`YYYY-MM-DD_发文机关_标题`；稳定引用用 `doc_id`。
- 原文不改；工作台的摘要/判断写 `annotations.json` 和 `00_索引/_工作台/<doc_id>.md`。
- 索引由 `00_工具/import_existing.py` 或后续采集脚本生成；不要手改 `index.json`。

## 本地文件服务

双击 `启动政策库服务.cmd`，或在仓库根目录运行：

```powershell
node 政策库/00_工具/serve-library.mjs
```

服务地址：`http://127.0.0.1:17865/`。工作台里的“本地原件”会跳到这个地址。
"""
    (LIB / "README.md").write_text(readme, encoding="utf-8")

    counts = {}
    for item in documents:
        key = f"{item['level']}/{item['type']}"
        counts[key] = counts.get(key, 0) + 1
    print(f"imported: {len(documents)} documents")
    for key in sorted(counts):
        print(f"  {key}: {counts[key]}")
    print(f"index: {LIB / '00_索引' / 'index.json'}")


if __name__ == "__main__":
    main()

