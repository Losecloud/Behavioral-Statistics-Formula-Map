# -*- coding: utf-8 -*-
"""从《行为科学统计精要 练习题汇总.md》生成随机抽题页面所需的静态数据。

用法（在项目根目录执行）：
    python tools/build_practice_data.py

产出：
    src/data/practiceData.ts    15 章 / 360 题的结构化题库
    src/data/practiceImages.ts  题干引用到的插图（base64 data URI，便于 file:// 单文件离线使用）

题库源文件更新后重跑本脚本即可，不需要改动 React 组件。

难度口径：第 1–4 章对半分（前 = 简单 / 后 = 中等，不设困难）；
第 5–15 章按章内题序三分位切分，仅这些章节的高三分位算困难。
"""
from __future__ import annotations

import base64
import io
import json
import math
import mimetypes
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KB = ROOT.parent.parent  # .../行为科学统计精要
SOURCE = KB / "05_练习" / "行为科学统计精要 练习题汇总.md"
IMAGE_DIR = KB / "03_插图" / "练习"
OUT_DATA = ROOT / "src" / "data" / "practiceData.ts"
OUT_IMAGES = ROOT / "src" / "data" / "practiceImages.ts"

CHAPTER_RE = re.compile(r"^##\s*第(\d+)章\s*(.+?)\s*$")
ROW_RE = re.compile(r"^\|\s*(\d+)-(\d+)\s*\|")
IMG_RE = re.compile(r"!\[[^\]]*\]\(\.\./03_插图/练习/([^)]+)\)")
BR_RE = re.compile(r"<br\s*/?>", re.I)


def split_rich(raw: str) -> tuple[list[dict], list[str]]:
    """把题干/答案拆成「文本段 / 图片段」序列，同时抽出图片文件名。

    <br> 视作换行；图片 markdown 替换成独立的图片段，保持它在原文中的位置。
    """
    parts: list[dict] = []
    images: list[str] = []
    for seg in BR_RE.split(raw):
        seg = seg.strip()
        if not seg:
            continue
        pos = 0
        for m in IMG_RE.finditer(seg):
            head = seg[pos:m.start()].strip()
            if head:
                parts.append({"k": "t", "v": head})
            parts.append({"k": "i", "v": m.group(1)})
            images.append(m.group(1))
            pos = m.end()
        tail = seg[pos:].strip()
        if tail:
            parts.append({"k": "t", "v": tail})
    return parts, images


CONCEPT_RE = re.compile(r"定义|解释|为什么|区别|是什么|何种|哪种|意义|目的|关系.*是什么")
TEST_RE = re.compile(r"显著|虚无假设|假设检验|拒绝|临界值|方差分析|卡方|检验|α\s*=")
CALC_RE = re.compile(
    r"计算|求出|Σ|\\Sigma|均值|中数|众数|方差|标准差|概率|回归|相关系数|"
    r"建立.*表|画出|绘制|多少|转换为|标准化|z 分数|置信区间|效应量"
)


def classify(stem: str, has_image: bool, has_sub: bool) -> str:
    """按设问方式给题目打一个题型标签（卡片头部展示）。"""
    if has_image:
        return "图表数据题"
    # 纯概念设问优先于计算 / 检验，避免「解释」「定义」被「求」等泛化词抢走
    if CONCEPT_RE.search(stem) and not TEST_RE.search(stem):
        return "概念辨析题"
    if TEST_RE.search(stem):
        return "假设检验题"
    if CALC_RE.search(stem):
        return "计算作图题"
    if has_sub:
        return "分问综合题"
    return "简答题"


def main() -> None:
    text = SOURCE.read_text(encoding="utf-8")
    chapters: list[dict] = []
    questions: list[dict] = []
    used_images: set[str] = set()
    current: dict | None = None

    for line in text.split("\n"):
        m = CHAPTER_RE.match(line)
        if m:
            current = {
                "id": int(m.group(1)),
                "name": m.group(2),
                "full": f"第{m.group(1)}章 {m.group(2)}",
                "items": [],
            }
            chapters.append(current)
            continue
        if not line.startswith("|") or not ROW_RE.match(line) or current is None:
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 3:
            raise ValueError(f"列数异常: {line[:80]}")
        chapter_no, seq = int(cells[0].split("-")[0]), int(cells[0].split("-")[1])
        if chapter_no != current["id"]:
            raise ValueError(f"章节号不一致: {cells[0]} @ {current['full']}")
        stem, answer = cells[1], cells[2]
        stem_parts, stem_images = split_rich(stem)
        answer_parts, answer_images = split_rich(answer)
        used_images.update(stem_images + answer_images)
        has_sub = bool(re.search(r"\ba\.\s", stem))
        current["items"].append(
            {
                "id": cells[0],
                "chapter": chapter_no,
                "chapterName": current["name"],
                "seq": seq,
                "type": classify(stem, bool(stem_images), has_sub),
                "hasSub": has_sub,
                "hasImage": bool(stem_images),
                "stem": stem_parts,
                "answer": answer_parts,
                "hasAnswer": bool(answer_parts) and answer.strip() not in ("—", "-", ""),
            }
        )

    # 难度分级（用户口径，2026-11-08 定稿）：
    #   第 1–4 章：取消三分位，改为对半分 —— 前半 = 简单，后半 = 中等，不设困难；
    #   第 5–15 章：仍按章内题序三分位（低 / 中 / 高 1/3 = 简单 / 中等 / 困难）；
    #   因此「困难」题目只可能来自第 5–15 章各自的高三分位。
    BASIC_CHAPTERS = 4  # 前四章为入门内容，不参与困难分级
    for ch in chapters:
        items = ch["items"]
        n = len(items)
        if ch["id"] <= BASIC_CHAPTERS:
            cut1, cut2 = math.ceil(n / 2), n
        else:
            cut1, cut2 = math.ceil(n / 3), math.ceil(2 * n / 3)
        for idx, q in enumerate(items):
            q["tier"] = "easy" if idx < cut1 else "medium" if idx < cut2 else "hard"
            q["rank"] = idx + 1
            q["chapterTotal"] = n
            questions.append(q)
        ch["count"] = n
        ch["easy"] = cut1
        ch["medium"] = cut2 - cut1
        ch["hard"] = n - cut2

    assert all(
        q["chapter"] > BASIC_CHAPTERS for q in questions if q["tier"] == "hard"
    ), "困难题不得出现在前四章"

    # 只内联真正被引用的插图
    missing = [f for f in used_images if not (IMAGE_DIR / f).exists()]
    if missing:
        raise FileNotFoundError(f"缺少插图: {missing}")
    image_map: dict[str, str] = {}
    for name in sorted(used_images):
        path = IMAGE_DIR / name
        mime = mimetypes.guess_type(name)[0] or "image/png"
        image_map[name] = f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"

    header = (
        "// 本文件由 tools/build_practice_data.py 自动生成，请勿手工编辑。\n"
        f"// 源：05_练习/行为科学统计精要 练习题汇总.md（{len(chapters)} 章 / {len(questions)} 题）\n\n"
    )
    OUT_DATA.write_text(
        header
        + "export type Tier = 'easy' | 'medium' | 'hard';\n\n"
        + "export interface RichPart { k: 't' | 'i'; v: string }\n\n"
        + "export interface PracticeQuestion {\n"
        + "  id: string; chapter: number; chapterName: string; seq: number;\n"
        + "  type: string; hasSub: boolean; hasImage: boolean;\n"
        + "  stem: RichPart[]; answer: RichPart[]; hasAnswer: boolean;\n"
        + "  tier: Tier; rank: number; chapterTotal: number;\n"
        + "}\n\n"
        + "export interface PracticeChapter {\n"
        + "  id: number; name: string; full: string;\n"
        + "  count: number; easy: number; medium: number; hard: number;\n"
        + "}\n\n"
        + "export const PRACTICE_CHAPTERS: PracticeChapter[] = "
        + json.dumps(
            [{k: c[k] for k in ("id", "name", "full", "count", "easy", "medium", "hard")} for c in chapters],
            ensure_ascii=False,
            indent=2,
        )
        + ";\n\n"
        + "export const PRACTICE_QUESTIONS: PracticeQuestion[] = "
        + json.dumps(questions, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )
    OUT_IMAGES.write_text(
        "// 本文件由 tools/build_practice_data.py 自动生成：题干插图 base64 内联，供 file:// 离线使用。\n"
        + "export const PRACTICE_IMAGES: Record<string, string> = "
        + json.dumps(image_map, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )

    tiers = {t: sum(1 for q in questions if q["tier"] == t) for t in ("easy", "medium", "hard")}
    types: dict[str, int] = {}
    for q in questions:
        types[q["type"]] = types.get(q["type"], 0) + 1
    print(f"章节 {len(chapters)} 章 / 题目 {len(questions)} 题")
    print(f"难度 {tiers}")
    hard_chapters = sorted({q["chapter"] for q in questions if q["tier"] == "hard"})
    print(f"困难题来源章节 {hard_chapters[0]}–{hard_chapters[-1]} 章（前 4 章无困难题）")
    print(f"题型 {types}")
    print(f"含插图题目 {sum(1 for q in questions if q['hasImage'])} 题，内联图片 {len(image_map)} 张")
    print(f"输出 {OUT_DATA.name} {OUT_DATA.stat().st_size / 1024:.0f} KB / {OUT_IMAGES.name} {OUT_IMAGES.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
