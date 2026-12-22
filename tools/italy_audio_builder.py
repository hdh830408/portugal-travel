import asyncio
import datetime
import difflib
import json
import os
import queue
import re
import subprocess
import sys
import threading
import tkinter as tk
from collections import Counter
from tkinter import filedialog, messagebox, scrolledtext, ttk

import edge_tts

DEFAULT_VOICE = 'ko-KR-SunHiNeural'
VOICES = [
    ('ko-KR-SunHiNeural', '차분한 여성 (ko-KR-SunHiNeural)'),
    ('ko-KR-InJoonNeural', '차분한 남성 (ko-KR-InJoonNeural)'),
]
DEFAULT_LANDMARK_TYPES = ['landmark', 'church', 'viewpoint', 'square', 'transport']
DEFAULT_PLACE_TYPES = ['landmark', 'church', 'viewpoint', 'square', 'transport', 'artwork']
DEFAULT_DAYS_LIST = ['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4', 'DAY 5', 'DAY 6', 'DAY 6 오후', '시에나 오페라 박물관']

TRAILING_NOTE_KEYWORDS = (
    '여행 당일 동선',
    '관람 확인 메모',
    '참고 메모',
    '체크 포인트',
    '원고 검토 결과',
    '제작 시 유의사항',
    '제작상 참고',
)
SPECIAL_BOOKEND_TITLES = ('프롤로그', '에필로그')

CIRCLED_CHARS = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'
CIRCLED_DIGIT_MAP = {ch: str(idx) for idx, ch in enumerate(CIRCLED_CHARS, start=1)}
PAUSE_MARKER_RE = re.compile(r'(?:\\?\[)?\s*(?:약\s*)?(\d+(?:\.\d+)?)\s*초\s*(?:정지|휴지|멈춤)\s*\]')

# MPEG-2 Layer III, 48 kbps, 24000 Hz, Mono, no CRC (edge_tts 출력 규격과 동일)
MP3_SILENCE_FRAME = b'\xff\xf3\x64\xc4' + b'\x00' * 140
MP3_FRAME_DURATION = 576 / 24000.0  # 0.024s (24ms) per 144-byte frame


# ─────────────────────────────────────────────────────────────
# 한글 로마자 변환 (영문 부제가 없을 때 안전한 MP3 파일명 생성용)
# ─────────────────────────────────────────────────────────────
CHO = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
JUNG = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
JONG = ['', 'k', 'k', 'ks', 'n', 'nj', 'nh', 't', 'l', 'lk', 'lm', 'lb', 'ls', 'lt', 'lp', 'lh', 'm', 'p', 'ps', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 'h']


def romanize_text(text):
    out = []
    for ch in text:
        code = ord(ch)
        if 0xAC00 <= code <= 0xD7A3:
            idx = code - 0xAC00
            c = idx // 588
            v = (idx % 588) // 28
            t = idx % 28
            out.append(CHO[c] + JUNG[v] + JONG[t])
        elif ch.isascii() and ch.isalnum():
            out.append(ch.lower())
        else:
            out.append('_')
    slug = re.sub(r'_+', '_', ''.join(out)).strip('_')
    return slug[:42] or 'place'


def make_audio_slug(title, subtitle):
    ascii_sub = re.sub(r'[^A-Za-z0-9]+', '_', subtitle or '').strip('_').lower()
    if len(ascii_sub) >= 4:
        return ascii_sub[:42]
    return romanize_text(title)


# ─────────────────────────────────────────────────────────────
# 1. 통합 원고 파서 (.md / .txt / 직접 붙여넣기 모두 지원)
# ─────────────────────────────────────────────────────────────
def normalize_manuscript_text(raw_text):
    """복사/붙여넣기 과정에서 이스케이프되거나 한 줄로 붙은 구분선·헤딩을 정규화."""
    text = raw_text.lstrip('\ufeff').replace('\r\n', '\n').replace('\r', '\n').strip()
    if not text:
        return ''

    # \[3초 정지], \* 등 마크다운 이스케이프 해제
    text = re.sub(r'\\([\[\]*_#])', r'\1', text)
    # *** 구분선 (인라인 포함) -> --- 블록 구분
    text = re.sub(r'\s*\*{3,}\s*', '\n\n---\n\n', text)
    # 한 줄 중간에 붙은 # 헤딩 분리 (예: "... --- # ② ... " 또는 "...습니다. # ③ ...")
    text = re.sub(
        rf'[ \t]+(#{{1,3}}\s*(?:[{CIRCLED_CHARS}]|\d+\s*[.)]|프롤로그|에필로그|원고\s*검토|제작\s*시\s*유의사항))',
        r'\n\n\1',
        text,
    )
    # 제목 뒤 영문/이탈리아어 괄호 표기 바로 다음에 본문이 붙은 경우 줄바꿈 분리
    text = re.sub(
        rf'^(\s*(?:#{{1,3}}\s*)?(?:[{CIRCLED_CHARS}]|\d+\s*[.)])\s+[^\n()]{{2,90}}\([A-Za-zÀ-ÖØ-öø-ÿ0-9\'’\s,.:;-]{{3,}}\))[ \t]+(\S)',
        r'\1\n\n\2',
        text,
        flags=re.M,
    )
    return text.strip()


def clean_heading_title(line):
    t = re.sub(r'^#+\s*', '', line).strip()
    t = t.strip('*').strip()

    circled_m = re.match(rf'^([{CIRCLED_CHARS}])\s*(.+)$', t)
    if circled_m:
        num = CIRCLED_DIGIT_MAP[circled_m.group(1)]
        rest = circled_m.group(2).strip()
        t = f'{num}. {rest}'
        t_no_num = rest
    else:
        t_no_num = re.sub(r'^\d+\s*[.)]\s*', '', t).strip()

    # 제목 끝의 원어 괄호 (예: (Madonna del Perdono)) 분리
    paren_sub = ''
    m_lat = re.search(r'\s*\(([A-Za-zÀ-ÖØ-öø-ÿ0-9\'’\s,.:;-]{3,})\)\s*$', t_no_num)
    if m_lat:
        paren_sub = m_lat.group(1).strip()
        t_no_num = t_no_num[:m_lat.start()].strip()
        t_prefix_m = re.match(r'^(\d+\s*[.)]\s*)', t)
        if t_prefix_m:
            t = f'{t_prefix_m.group(1)}{t_no_num}'
        else:
            t = t_no_num

    return t, t_no_num, paren_sub


def is_numbered_heading(line):
    return bool(re.match(rf'^#{{1,3}}\s*(?:\d+\s*[.)]|[{CIRCLED_CHARS}])\s*\S', line))


def is_plain_circled_heading(line):
    return bool(re.match(rf'^[{CIRCLED_CHARS}]\s+\S', line)) and len(line) < 140


def is_bookend_heading(line):
    """번호 없는 프롤로그/에필로그 마크다운 헤딩 여부 판단."""
    if not re.match(r'^#{1,3}\s+\S', line):
        return False
    _, clean, _ = clean_heading_title(line)
    return any(clean == k or clean.endswith(f' {k}') or clean.startswith(f'{k}:') or clean.startswith(f'{k} ') for k in SPECIAL_BOOKEND_TITLES)


def is_note_heading(line):
    """참고/검토 메모용 마크다운 헤딩 여부 판단."""
    if not re.match(r'^#{1,3}\s+\S', line):
        return False
    _, clean, _ = clean_heading_title(line)
    return any(k in clean for k in TRAILING_NOTE_KEYWORDS)


def is_plain_numbered_heading(line):
    return bool(re.match(rf'^(?:\d+\s*[.)]|[{CIRCLED_CHARS}])\s+\S', line)) and len(line) < 140


def is_subtitle_line(line):
    if line.startswith('#'):
        return True
    if line.startswith('**') and line.endswith('**') and len(line) >= 5 and len(line) < 120:
        return True
    return False


def strip_subtitle_markup(line):
    s = re.sub(r'^#+\s*', '', line).strip()
    if s.startswith('**') and s.endswith('**'):
        s = s[2:-2].strip()
    return s


def extract_doc_context(intro_lines):
    """첫 섹션 이전 문서 헤더에서 작품군/지역 컨텍스트 문자열 추출."""
    headers = []
    for line in intro_lines:
        s = line.strip()
        if s.startswith('#'):
            _, clean, _ = clean_heading_title(s)
            if clean and not any(k in clean for k in ('오디오 가이드', '최종완성본', '최종 완성본')):
                headers.append(clean)
            elif clean:
                trimmed = re.sub(r'\s*(?:오디오\s*가이드|최종\s*완성본).*$', '', clean).strip()
                if trimmed:
                    headers.append(trimmed)
    return ' '.join(headers[:2]).strip()


def clean_body_and_build_timeline(body_text):
    """본문에서 마크다운 강조(**)와 [N초 정지] 지시문을 파싱해 문단과 무음 타임라인 생성."""
    cleaned = re.sub(r'\*\*(.+?)\*\*', r'\1', body_text, flags=re.S)
    tokens = PAUSE_MARKER_RE.split(cleaned)
    # tokens: [text0, pause_sec1, text1, pause_sec2, ...]
    timeline = []
    for idx, tok in enumerate(tokens):
        if idx % 2 == 0:
            part = tok.strip()
            if not part:
                continue
            for raw_p in re.split(r'\n\s*\n', part):
                p_clean = re.sub(r'[ \t]*\n[ \t]*', ' ', raw_p).strip()
                if p_clean:
                    timeline.append(('text', p_clean))
        else:
            try:
                sec = float(tok)
            except ValueError:
                sec = 0.0
            if sec > 0 and timeline and timeline[-1][0] == 'text':
                timeline.append(('pause', sec))

    while timeline and timeline[-1][0] == 'pause':
        timeline.pop()

    paragraphs = [val for kind, val in timeline if kind == 'text']
    pause_count = sum(1 for kind, _ in timeline if kind == 'pause')
    return paragraphs, timeline, pause_count


def parse_single_block(block_text, doc_context=''):
    lines = [l.rstrip() for l in block_text.splitlines()]
    non_empty_indices = [i for i, l in enumerate(lines) if l.strip() and not re.match(r'^-{3,}$', l.strip())]
    if not non_empty_indices:
        return None

    first_i = non_empty_indices[0]
    full_title, clean_title, paren_sub = clean_heading_title(lines[first_i])

    if not clean_title:
        return None

    # 부록/메모 섹션 제외
    if not re.match(r'^\d+\s*[.)]', full_title) and any(k in clean_title for k in TRAILING_NOTE_KEYWORDS):
        return None

    cursor = first_i + 1
    subtitle = paren_sub

    # 바로 다음 비어있지 않은 줄이 부제(##, ###, **...**)인지 확인
    next_idx = next((i for i in non_empty_indices if i > first_i), None)
    if next_idx is not None and is_subtitle_line(lines[next_idx].strip()):
        explicit_sub = strip_subtitle_markup(lines[next_idx].strip())
        if explicit_sub:
            subtitle = explicit_sub
        cursor = next_idx + 1

    body_lines = []
    for l in lines[cursor:]:
        if re.match(r'^-{3,}$', l.strip()):
            continue
        body_lines.append(l)

    body_text = '\n'.join(body_lines).strip()
    paragraphs, timeline, pause_count = clean_body_and_build_timeline(body_text)

    if not paragraphs:
        return None

    return {
        'title': full_title,
        'clean_title': clean_title,
        'subtitle': subtitle,
        'paragraphs': paragraphs,
        'timeline': timeline,
        'pause_count': pause_count,
        'doc_context': doc_context,
    }


def parse_manuscript(raw_text):
    text = normalize_manuscript_text(raw_text)
    if not text:
        return []

    lines = text.split('\n')

    # 패턴 1: 마크다운 번호 헤딩 또는 원문자 헤딩(①~⑳) / 프롤로그·에필로그가 포함된 경우
    section_idxs = [
        i for i, l in enumerate(lines)
        if is_numbered_heading(l.strip()) or is_plain_circled_heading(l.strip())
    ]
    if section_idxs:
        all_markers = [
            i for i, l in enumerate(lines)
            if (
                is_numbered_heading(l.strip())
                or is_plain_circled_heading(l.strip())
                or is_bookend_heading(l.strip())
                or is_note_heading(l.strip())
            )
        ]
        first_sec = all_markers[0]
        doc_context = extract_doc_context(lines[:first_sec])
        body_lines = lines[first_sec:]
        blocks = []
        current = []
        for l in body_lines:
            s = l.strip()
            is_boundary = (
                is_numbered_heading(s)
                or is_plain_circled_heading(s)
                or is_bookend_heading(s)
                or is_note_heading(s)
            )
            if is_boundary and current:
                blocks.append('\n'.join(current))
                current = [l]
            else:
                current.append(l)
        if current:
            blocks.append('\n'.join(current))

        results = []
        for b in blocks:
            if '\n---' in b:
                b = b.split('\n---')[0]
            parsed = parse_single_block(b, doc_context=doc_context)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 2: 마크다운 # 없이 '1. 장소명' 또는 '① 장소명' 형태가 2개 이상 있는 순수 txt 원고
    plain_idxs = [i for i, l in enumerate(lines) if is_plain_numbered_heading(l.strip())]
    if len(plain_idxs) >= 2:
        doc_context = extract_doc_context(lines[:plain_idxs[0]])
        body_lines = lines[plain_idxs[0]:]
        blocks = []
        current = []
        for l in body_lines:
            if is_plain_numbered_heading(l.strip()) and current:
                blocks.append('\n'.join(current))
                current = [l]
            else:
                current.append(l)
        if current:
            blocks.append('\n'.join(current))

        results = []
        for b in blocks:
            if '\n---' in b:
                b = b.split('\n---')[0]
            parsed = parse_single_block(b, doc_context=doc_context)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 3: 번호는 없지만 --- 구분선으로 여러 개 나뉘었거나 단일 원고인 경우
    if re.search(r'(?m)^-{3,}$', text):
        raw_blocks = [b.strip() for b in re.split(r'(?m)^-{3,}$', text) if b.strip()]
        doc_context = extract_doc_context(raw_blocks[0].splitlines()) if raw_blocks else ''
        results = []
        for b in raw_blocks:
            parsed = parse_single_block(b, doc_context=doc_context)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 4: 번호·구분선 없는 단일 원고 (예: # 플로제 곤돌라)
    parsed = parse_single_block(text)
    return [parsed] if parsed else []


# ─────────────────────────────────────────────────────────────
# 2. italy_data.js 동적 스키마 로더 & 스마트 매칭 엔진
# ─────────────────────────────────────────────────────────────
def extract_js_array_literal(src, const_name):
    """JS 파일에서 `const <const_name> = [ ... ];`의 내부 문자열과 닫는 괄호 위치를 반환."""
    m = re.search(rf'const\s+{re.escape(const_name)}\s*=\s*\[', src)
    if not m:
        return None, -1

    arr_start = m.end()
    depth = 1
    i = arr_start
    in_str = None
    in_line_comment = False
    in_block_comment = False
    n = len(src)

    while i < n and depth > 0:
        ch = src[i]
        nxt = src[i + 1] if i + 1 < n else ''
        if in_line_comment:
            if ch == '\n':
                in_line_comment = False
        elif in_block_comment:
            if ch == '*' and nxt == '/':
                in_block_comment = False
                i += 1
        elif in_str:
            if ch == '\\':
                i += 1
            elif ch == in_str:
                in_str = None
        else:
            if ch == '/' and nxt == '/':
                in_line_comment = True
                i += 1
            elif ch == '/' and nxt == '*':
                in_block_comment = True
                i += 1
            elif ch in ('"', "'", '`'):
                in_str = ch
            elif ch == '[':
                depth += 1
            elif ch == ']':
                depth -= 1
                if depth == 0:
                    return src[arr_start:i], i
        i += 1

    return None, -1


def extract_top_level_objects(arr_body):
    """JS 배열 본문에서 최상위 `{ ... }` 객체 블록 리스트를 순서대로 추출."""
    if not arr_body:
        return []
    blocks = []
    obj_depth = 0
    obj_start = -1
    in_str = None
    in_line_comment = False
    in_block_comment = False
    j = 0
    m_len = len(arr_body)

    while j < m_len:
        ch = arr_body[j]
        nxt = arr_body[j + 1] if j + 1 < m_len else ''
        if in_line_comment:
            if ch == '\n':
                in_line_comment = False
        elif in_block_comment:
            if ch == '*' and nxt == '/':
                in_block_comment = False
                j += 1
        elif in_str:
            if ch == '\\':
                j += 1
            elif ch == in_str:
                in_str = None
        else:
            if ch == '/' and nxt == '/':
                in_line_comment = True
                j += 1
            elif ch == '/' and nxt == '*':
                in_block_comment = True
                j += 1
            elif ch in ('"', "'", '`'):
                in_str = ch
            elif ch == '{':
                if obj_depth == 0:
                    obj_start = j
                obj_depth += 1
            elif ch == '}':
                obj_depth -= 1
                if obj_depth == 0 and obj_start != -1:
                    blocks.append(arr_body[obj_start:j + 1])
                    obj_start = -1
        j += 1

    return blocks


def load_repo_schema(italy_data_path):
    """italy_data.js에서 PLACES, LANDMARK_TYPES, ITINERARY, CHECKLIST_COLLECTIONS를 동적 파싱."""
    with open(italy_data_path, 'r', encoding='utf-8') as f:
        src = f.read()

    # 1) LANDMARK_TYPES
    lm_body, _ = extract_js_array_literal(src, 'LANDMARK_TYPES')
    landmark_types = re.findall(r'["\']([^"\']+)["\']', lm_body) if lm_body else list(DEFAULT_LANDMARK_TYPES)
    if not landmark_types:
        landmark_types = list(DEFAULT_LANDMARK_TYPES)

    # 2) PLACES
    places_body, arr_end = extract_js_array_literal(src, 'PLACES')
    if places_body is None:
        raise ValueError('italy_data.js에서 PLACES 배열을 찾을 수 없습니다.')

    places = []
    for block in extract_top_level_objects(places_body):
        name_m = re.search(r'\bname\s*:\s*(["\'])(.*?)\1', block)
        if not name_m:
            continue
        sname_m = re.search(r'\bsearchName\s*:\s*(["\'])(.*?)\1', block)
        type_m = re.search(r'\btype\s*:\s*(["\'])(.*?)\1', block)
        chk_m = re.search(r'\bchecklist\s*:\s*(true|false)\b', block)
        rating_m = re.search(r'\brating\s*:\s*(["\'])(.*?)\1', block)
        hours_m = re.search(r'\bhours\s*:\s*(["\'])(.*?)\1', block)
        days_m = re.search(r'\bdays\s*:\s*\[(.*?)\]', block, re.S)
        days = re.findall(r'["\']([^"\']+)["\']', days_m.group(1)) if days_m else []
        ptype = type_m.group(2) if type_m else 'landmark'
        is_chk_flag = bool(chk_m and chk_m.group(1) == 'true')
        is_checklist = (ptype in landmark_types) or is_chk_flag

        places.append({
            'name': name_m.group(2),
            'searchName': sname_m.group(2) if sname_m else '',
            'type': ptype,
            'checklist': is_chk_flag,
            'is_checklist': is_checklist,
            'rating': rating_m.group(2) if rating_m else '',
            'hours': hours_m.group(2) if hours_m else '',
            'days': days,
        })

    # 3) ITINERARY & CHECKLIST_COLLECTIONS
    itinerary_days = []
    itin_body, _ = extract_js_array_literal(src, 'ITINERARY')
    if itin_body:
        for block in extract_top_level_objects(itin_body):
            dm = re.search(r'\bday\s*:\s*(["\'])(.*?)\1', block)
            if dm and dm.group(2) not in itinerary_days:
                itinerary_days.append(dm.group(2))

    collection_keys = []
    col_body, _ = extract_js_array_literal(src, 'CHECKLIST_COLLECTIONS')
    if col_body:
        for block in extract_top_level_objects(col_body):
            km = re.search(r'\bkey\s*:\s*(["\'])(.*?)\1', block)
            if km and km.group(2) not in collection_keys:
                collection_keys.append(km.group(2))

    all_groups = itinerary_days + [k for k in collection_keys if k not in itinerary_days]
    if not all_groups:
        all_groups = list(DEFAULT_DAYS_LIST)

    all_types = list(dict.fromkeys(landmark_types + ['artwork'] + [p['type'] for p in places if p['is_checklist']]))

    search_counts = Counter(norm_place_name(p['searchName']) for p in places if p.get('searchName'))
    shared_search_names = {sn for sn, cnt in search_counts.items() if sn and cnt >= 2}

    return {
        'places': places,
        'checklist_places': [p for p in places if p['is_checklist']],
        'arr_end': arr_end,
        'landmark_types': landmark_types,
        'place_types': all_types,
        'itinerary_days': itinerary_days,
        'collection_keys': collection_keys,
        'groups': all_groups,
        'shared_search_names': shared_search_names,
    }


def load_places_from_italy_data(italy_data_path):
    """하위 호환 래퍼: (places, arr_end) 반환."""
    schema = load_repo_schema(italy_data_path)
    return schema['places'], schema['arr_end']


def norm_place_name(s):
    s = (s or '').lower()
    s = re.sub(r'\s+', '', s)
    s = re.sub(r'[·•—\-:&(),.\'"`〈〉《》「」\[\]/!?]', '', s)
    return s


def norm_no_particles(s):
    s = re.sub(r'(?<=[가-힣])(?:과|와)\s+', ' ', s or '')
    return norm_place_name(s)


def build_missing_checklist_entries(schema, existing_guides):
    """현재 체크리스트 대상 중 AUDIO_GUIDES에 아직 없는 항목 목록을 그룹 순서대로 반환."""
    groups_order = schema['groups']
    checklist_places = schema['checklist_places']
    entries = []
    seen_pairs = set()

    for g in groups_order:
        for p in checklist_places:
            if g in (p.get('days') or []):
                has_audio = p['name'] in existing_guides
                pair = (g, p['name'])
                if pair in seen_pairs:
                    continue
                seen_pairs.add(pair)
                entries.append({
                    'group': g,
                    'name': p['name'],
                    'type': p['type'],
                    'has_audio': has_audio,
                    'meta': ' · '.join(x for x in (p.get('rating'), p.get('hours')) if x),
                })

    # days가 기존 ITINERARY/CHECKLIST_COLLECTIONS에 없는 checklist 항목도 누락 없이 포함
    listed_names = {e['name'] for e in entries}
    for p in checklist_places:
        if p['name'] not in listed_names:
            g = p['days'][0] if p.get('days') else '기타'
            entries.append({
                'group': g,
                'name': p['name'],
                'type': p['type'],
                'has_audio': p['name'] in existing_guides,
                'meta': ' · '.join(x for x in (p.get('rating'), p.get('hours')) if x),
            })

    return entries


def smart_match_place(
    clean_title,
    subtitle,
    places,
    existing_guides=None,
    shared_search_names=None,
    doc_context='',
    used_targets=None,
):
    shared_sn = shared_search_names or set()
    used = used_targets or set()

    def available_bonus(name):
        return 0.0 if name not in used else -0.25

    # 0단계: 기존 AUDIO_GUIDES의 title/displayTitle과 일치하면 해당 키 반환
    if existing_guides:
        target_n = norm_no_particles(clean_title)
        for k, g in existing_guides.items():
            g_title = re.sub(r'^\d+\s*[.)]\s*', '', str(g.get('title', ''))).strip()
            if g_title and norm_no_particles(g_title) == target_n and k not in used:
                return k, 'alias'

    # 0.5단계: 프롤로그 / 에필로그 + doc_context 결합 매칭
    title_norm = norm_no_particles(clean_title)
    if doc_context and any(title_norm == k or title_norm.startswith(k) for k in SPECIAL_BOOKEND_TITLES):
        bookend_key = next(k for k in SPECIAL_BOOKEND_TITLES if title_norm == k or title_norm.startswith(k))
        ctx_tokens = [norm_place_name(tok) for tok in re.split(r'\s+', doc_context) if len(norm_place_name(tok)) >= 2]
        best_ctx_name = None
        best_ctx_hits = 0
        for p in places:
            if p['name'] in used:
                continue
            pn = norm_no_particles(p['name'])
            if bookend_key in pn:
                hits = sum(1 for tok in ctx_tokens if tok in pn)
                if hits > best_ctx_hits:
                    best_ctx_hits = hits
                    best_ctx_name = p['name']
        if best_ctx_name and best_ctx_hits > 0:
            return best_ctx_name, 'context-bookend'

    # 1단계: 완전 일치
    for p in places:
        if p['name'] == clean_title and p['name'] not in used:
            return p['name'], 'exact'

    # 2단계: 정규화 일치 (괄호·띄어쓰기·특수문자·콜론·접속사 과/와 무시)
    target_n1 = norm_place_name(clean_title)
    target_n2 = norm_no_particles(clean_title)
    for p in places:
        if p['name'] in used:
            continue
        pn1 = norm_place_name(p['name'])
        pn2 = norm_no_particles(p['name'])
        base_p = norm_no_particles(re.sub(r'\([^)]*\)', '', p['name']))
        if target_n1 == pn1 or target_n2 == pn2 or target_n2 == pn1 or (base_p and target_n2 == base_p):
            return p['name'], 'normalized'

    # 3단계: 유사도 + 고유 searchName 부제 비교
    best_name = None
    best_score = 0.0
    sub_norm = norm_place_name(subtitle or '')

    for p in places:
        pn = norm_no_particles(p['name'])
        base_p = norm_no_particles(re.sub(r'\([^)]*\)', '', p['name']))
        s1 = difflib.SequenceMatcher(None, target_n2, pn).ratio()
        s2 = difflib.SequenceMatcher(None, target_n2, base_p).ratio() if base_p else 0.0
        score = max(s1, s2)

        if target_n2 and (target_n2 in pn or pn in target_n2):
            score = max(score, 0.88)

        sn = norm_place_name(p.get('searchName', ''))
        # 여러 항목이 공유하는 searchName(예: 오페라 박물관 18개)은 오매칭 방지를 위해 제외
        if sub_norm and sn and sn not in shared_sn:
            sub_sim = difflib.SequenceMatcher(None, sub_norm, sn).ratio()
            if sub_norm in sn or sn in sub_norm:
                sub_sim = max(sub_sim, 0.9)
            score = max(score, sub_sim * 0.96)

        score += available_bonus(p['name'])

        if score > best_score:
            best_score = score
            best_name = p['name']

    if best_score >= 0.72 and best_name:
        return best_name, f'fuzzy({best_score:.2f})'

    return None, 'unmatched'


def load_audio_guides(guide_js_path):
    if not os.path.exists(guide_js_path):
        return {}
    with open(guide_js_path, 'r', encoding='utf-8') as f:
        src = f.read()
    start = src.index('{')
    end = src.rindex('}') + 1
    return json.loads(src[start:end])


def next_audio_index(audio_dir):
    if not os.path.exists(audio_dir):
        return 1
    max_num = 0
    for fn in os.listdir(audio_dir):
        m = re.match(r'^(\d+)_', fn)
        if m:
            max_num = max(max_num, int(m.group(1)))
    return max_num + 1


# ─────────────────────────────────────────────────────────────
# 3. MP3 생성 + WordBoundary 타임스탬프 매핑
# ─────────────────────────────────────────────────────────────
def norm_word(s):
    return re.sub(r'[^0-9A-Za-z가-힣]', '', s)


def map_word_events_to_paragraphs(paragraphs, events):
    norm_paras = [norm_word(p) for p in paragraphs]
    para_times = [None] * len(paragraphs)

    p_idx = 0
    consumed = 0
    for ev in events:
        ev_norm = norm_word(ev['text'])
        if not ev_norm:
            continue
        while p_idx < len(norm_paras) and consumed >= len(norm_paras[p_idx]):
            p_idx += 1
            consumed = 0
        if p_idx >= len(norm_paras):
            break

        if para_times[p_idx] is None:
            para_times[p_idx] = round(ev['offset'] / 1e7, 2)

        consumed += len(ev_norm)
        while p_idx < len(norm_paras) and consumed > len(norm_paras[p_idx]):
            leftover = consumed - len(norm_paras[p_idx])
            p_idx += 1
            consumed = leftover
            if p_idx < len(norm_paras) and para_times[p_idx] is None and leftover > 0:
                para_times[p_idx] = round(ev['offset'] / 1e7, 2)

    for i in range(len(para_times)):
        if para_times[i] is None:
            para_times[i] = para_times[i - 1] if i > 0 else 0.0
    return para_times


def make_mp3_silence_frames(seconds):
    """edge_tts와 동일한 규격(MPEG-2 Layer III 48kbps 24kHz Mono)의 무음 MP3 프레임 생성."""
    n_frames = max(1, int(round(float(seconds) / MP3_FRAME_DURATION)))
    return MP3_SILENCE_FRAME * n_frames, round(n_frames * MP3_FRAME_DURATION, 4)


async def _synthesize_edge_segment(text, voice):
    c = edge_tts.Communicate(text, voice, rate='+0%', boundary='WordBoundary')
    seg_bytes = bytearray()
    seg_events = []
    async for ch in c.stream():
        if ch['type'] == 'audio':
            seg_bytes.extend(ch['data'])
        elif ch['type'] == 'WordBoundary':
            seg_events.append(ch)
    return seg_bytes, seg_events


async def synth_one(sem, item, out_path, voice):
    async with sem:
        paras = item['paragraphs']
        timeline = item.get('timeline') or [('text', p) for p in paras]
        has_pause = any(kind == 'pause' for kind, _ in timeline)

        audio_bytes = bytearray()
        events = []

        if not has_pause:
            text = '\n\n'.join(paras)
            seg_bytes, seg_events = await _synthesize_edge_segment(text, voice)
            audio_bytes.extend(seg_bytes)
            events.extend(seg_events)
        else:
            # 연속된 텍스트 문단을 묶어 합성하고 [N초 정지] 위치마다 실제 무음 프레임 삽입
            grouped = []
            text_buf = []
            for kind, val in timeline:
                if kind == 'text':
                    text_buf.append(val)
                elif kind == 'pause':
                    if text_buf:
                        grouped.append(('text_group', '\n\n'.join(text_buf)))
                        text_buf = []
                    grouped.append(('pause', val))
            if text_buf:
                grouped.append(('text_group', '\n\n'.join(text_buf)))

            elapsed_sec = 0.0
            for kind, val in grouped:
                if kind == 'text_group':
                    seg_bytes, seg_events = await _synthesize_edge_segment(val, voice)
                    base_ticks = int(round(elapsed_sec * 1e7))
                    for ev in seg_events:
                        ev_copy = dict(ev)
                        ev_copy['offset'] = ev['offset'] + base_ticks
                        events.append(ev_copy)
                    audio_bytes.extend(seg_bytes)
                    elapsed_sec += len(seg_bytes) / 6000.0
                elif kind == 'pause':
                    sil_bytes, sil_dur = make_mp3_silence_frames(val)
                    audio_bytes.extend(sil_bytes)
                    elapsed_sec += sil_dur

        with open(out_path, 'wb') as f:
            f.write(audio_bytes)

        para_times = map_word_events_to_paragraphs(paras, events)
        duration = round((len(audio_bytes) * 8) / 48000, 2)
        last_ev_end = round((events[-1]['offset'] + events[-1]['duration']) / 1e7, 2) if events else duration
        return len(audio_bytes), round(max(duration, last_ev_end), 2), para_times


# ─────────────────────────────────────────────────────────────
# 4. 코드 반영 (italy_data.js, audio_guides.js, index.html, sw.js)
# ─────────────────────────────────────────────────────────────
def append_places_to_italy_data(italy_data_path, new_places, collection_keys=None):
    if not new_places:
        return
    with open(italy_data_path, 'r', encoding='utf-8') as f:
        src = f.read()
    _, arr_end = load_places_from_italy_data(italy_data_path)
    col_set = set(collection_keys or [])

    snippets = []
    for np in new_places:
        esc = lambda v: str(v).replace('\\', '\\\\').replace('"', '\\"')
        days_js = ', '.join(f'"{esc(d)}"' for d in np['days'])
        needs_checklist_flag = bool(
            np.get('checklist')
            or np['type'] == 'artwork'
            or any(d in col_set for d in np['days'])
        )
        checklist_line = '    checklist: true,\n' if needs_checklist_flag else ''
        snippets.append(
            f'  ,{{\n'
            f'    name: "{esc(np["name"])}",\n'
            f'    searchName: "{esc(np["searchName"])}",\n'
            f'    rating: "🎧 오디오 가이드",\n'
            f'    price: "현장 확인",\n'
            f'    hours: "일정 확인",\n'
            f'    type: "{esc(np["type"])}",\n'
            f'{checklist_line}'
            f'    address: "Italy",\n'
            f'    description: "{esc(np["description"])}",\n'
            f'    days: [{days_js}]\n'
            f'  }}'
        )

    before = src[:arr_end].rstrip()
    after = src[arr_end:]
    new_src = before + '\n' + '\n'.join(snippets) + '\n' + after
    with open(italy_data_path, 'w', encoding='utf-8') as f:
        f.write(new_src)


def bump_cache_versions(repo_dir):
    index_path = os.path.join(repo_dir, 'italy', 'index.html')
    sw_path = os.path.join(repo_dir, 'sw.js')

    new_v = None
    if os.path.exists(index_path):
        with open(index_path, 'r', encoding='utf-8') as f:
            html = f.read()
        today = datetime.date.today().strftime('%Y%m%d')
        existing = re.findall(rf'\?v={today}([a-z])', html)
        next_char = chr(ord(max(existing)) + 1) if existing else 'a'
        if ord(next_char) > ord('z'):
            next_char = 'z'
        new_v = f'{today}{next_char}'
        html_updated = re.sub(r'(\.(?:css|js)\?v=)[0-9a-zA-Z_-]+', rf'\g<1>{new_v}', html)
        with open(index_path, 'w', encoding='utf-8') as f:
            f.write(html_updated)

    new_sw_ver = None
    if os.path.exists(sw_path):
        with open(sw_path, 'r', encoding='utf-8') as f:
            sw = f.read()
        m = re.search(r"(const\s+CACHE_NAME\s*=\s*['\"]travel-archive-v)(\d+)(['\"])", sw)
        if m:
            next_num = int(m.group(2)) + 1
            new_sw_ver = f'travel-archive-v{next_num}'
            sw = sw[:m.start()] + f"{m.group(1)}{next_num}{m.group(3)}" + sw[m.end():]
            with open(sw_path, 'w', encoding='utf-8') as f:
                f.write(sw)

    return new_v, new_sw_ver


# ─────────────────────────────────────────────────────────────
# 5. Windows GUI 애플리케이션 (Tkinter)
# ─────────────────────────────────────────────────────────────
class AudioBuilderApp:
    def __init__(self, root):
        self.root = root
        self.root.title('🎧 Italy Audio Guide Builder (체크리스트 자동 연동)')
        self.root.geometry('1240x860')
        self.root.minsize(1020, 720)

        self.log_queue = queue.Queue()
        self.schema = {
            'places': [],
            'checklist_places': [],
            'landmark_types': list(DEFAULT_LANDMARK_TYPES),
            'place_types': list(DEFAULT_PLACE_TYPES),
            'itinerary_days': [],
            'collection_keys': [],
            'groups': list(DEFAULT_DAYS_LIST),
            'shared_search_names': set(),
        }
        self.places = []
        self.existing_guides = {}
        self.checklist_entries = []
        self.parsed_items = []
        self.is_running = False
        self.last_mtimes = (0.0, 0.0)

        default_repo = self.detect_default_repo()
        self.repo_var = tk.StringVar(value=default_repo)
        self.file_label_var = tk.StringVar(value='선택된 파일 없음 (.md / .txt 열기 또는 아래에 직접 붙여넣기)')
        self.voice_var = tk.StringVar(value=VOICES[0][0])
        self.bump_cache_var = tk.BooleanVar(value=True)
        self.git_push_var = tk.BooleanVar(value=False)
        self.show_all_places_var = tk.BooleanVar(value=False)
        self.checklist_filter_var = tk.StringVar(value='전체 미연결')
        self.missing_summary_var = tk.StringVar(value='로딩 중...')

        self.target_var = tk.StringVar()
        self.new_day_var = tk.StringVar(value='DAY 6 오후')
        self.new_type_var = tk.StringVar(value='landmark')
        self.selected_idx = None

        self.build_ui()
        self.reload_repo_data()
        self.root.bind('<FocusIn>', self.on_window_focus)
        self.root.after(120, self.drain_logs)

    def detect_default_repo(self):
        candidates = []
        if getattr(sys, 'frozen', False):
            exe_dir = os.path.dirname(sys.executable)
            candidates.extend([exe_dir, os.path.dirname(exe_dir)])
        else:
            script_dir = os.path.dirname(os.path.abspath(__file__))
            candidates.extend([script_dir, os.path.dirname(script_dir)])
        candidates.append(r'D:\portugal-travel-main')
        for c in candidates:
            if os.path.exists(os.path.join(c, 'italy', 'italy_data.js')):
                return os.path.normpath(c)
        return r'D:\portugal-travel-main'

    def build_ui(self):
        pad = {'padx': 10, 'pady': 6}

        # 1) 프로젝트 경로 및 원고 입력
        top_frame = ttk.LabelFrame(self.root, text='1. 프로젝트 경로 및 원고 입력 (.md / .txt / 붙여넣기)')
        top_frame.pack(fill='x', **pad)

        row1 = ttk.Frame(top_frame)
        row1.pack(fill='x', padx=8, pady=6)
        ttk.Label(row1, text='저장소 폴더:').pack(side='left')
        ttk.Entry(row1, textvariable=self.repo_var, width=56).pack(side='left', padx=6, fill='x', expand=True)
        ttk.Button(row1, text='폴더 찾기', command=self.choose_repo).pack(side='left', padx=2)
        ttk.Button(row1, text='🔄 새로고침', command=self.reload_repo_data).pack(side='left', padx=2)

        row2 = ttk.Frame(top_frame)
        row2.pack(fill='x', padx=8, pady=(0, 6))
        ttk.Button(row2, text='📂 .md / .txt 파일 열기', command=self.open_file).pack(side='left')
        ttk.Button(row2, text='📋 클립보드 붙여넣기', command=self.paste_clipboard).pack(side='left', padx=6)
        ttk.Button(row2, text='🧹 입력 지우기', command=self.clear_text).pack(side='left')
        ttk.Label(row2, textvariable=self.file_label_var, foreground='#555').pack(side='left', padx=10)
        ttk.Button(row2, text='🔍 원고 분석 · 자동 매칭', command=self.analyze_input).pack(side='right')

        self.text_input = scrolledtext.ScrolledText(top_frame, height=9, font=('Malgun Gothic', 9))
        self.text_input.pack(fill='x', padx=8, pady=(0, 8))

        # 2) 좌: 오디오 미연결 체크리스트 자동 감지 | 우: 원고 매칭 표
        mid_pane = ttk.PanedWindow(self.root, orient='horizontal')
        mid_pane.pack(fill='both', expand=True, **pad)

        # 좌측: 체크리스트 미연결 현황
        left_frame = ttk.LabelFrame(mid_pane, text='2-A. 📋 체크리스트 오디오 현황 (자동 감지)')
        mid_pane.add(left_frame, weight=1)

        filter_row = ttk.Frame(left_frame)
        filter_row.pack(fill='x', padx=8, pady=(6, 4))
        ttk.Label(filter_row, text='보기:').pack(side='left')
        self.checklist_filter_combo = ttk.Combobox(filter_row, textvariable=self.checklist_filter_var, width=22, state='readonly')
        self.checklist_filter_combo.pack(side='left', padx=6, fill='x', expand=True)
        self.checklist_filter_combo.bind('<<ComboboxSelected>>', lambda _e: self.refresh_checklist_tree())
        ttk.Label(filter_row, textvariable=self.missing_summary_var, foreground='#b45309', font=('Malgun Gothic', 9, 'bold')).pack(side='right')

        c_cols = ('group', 'place', 'audio_state')
        self.checklist_tree = ttk.Treeview(left_frame, columns=c_cols, show='headings', height=8)
        self.checklist_tree.heading('group', text='그룹')
        self.checklist_tree.heading('place', text='체크리스트 항목')
        self.checklist_tree.heading('audio_state', text='오디오')

        self.checklist_tree.column('group', width=115)
        self.checklist_tree.column('place', width=190)
        self.checklist_tree.column('audio_state', width=65, anchor='center')

        c_vsb = ttk.Scrollbar(left_frame, orient='vertical', command=self.checklist_tree.yview)
        self.checklist_tree.configure(yscrollcommand=c_vsb.set)
        self.checklist_tree.pack(side='top', fill='both', expand=True, padx=8, pady=(0, 4))
        c_vsb.place(in_=self.checklist_tree, relx=1.0, rely=0, relheight=1.0, anchor='ne')
        self.checklist_tree.bind('<Double-1>', lambda _e: self.assign_checklist_to_selected_row())

        left_btns = ttk.Frame(left_frame)
        left_btns.pack(fill='x', padx=8, pady=(2, 8))
        ttk.Button(left_btns, text='🔗 선택 원고에 연결', command=self.assign_checklist_to_selected_row).pack(side='left')
        ttk.Button(left_btns, text='📝 미연결 원고 템플릿 삽입', command=self.insert_missing_template).pack(side='right')

        # 우측: 원고 파싱 및 매칭 표
        right_frame = ttk.LabelFrame(mid_pane, text='2-B. 파싱 결과 및 체크리스트 매칭 확인 (행 클릭으로 수정)')
        mid_pane.add(right_frame, weight=2)

        cols = ('idx', 'raw_title', 'subtitle', 'target_place', 'status', 'paras')
        self.tree = ttk.Treeview(right_frame, columns=cols, show='headings', height=8)
        self.tree.heading('idx', text='#')
        self.tree.heading('raw_title', text='원고 제목')
        self.tree.heading('subtitle', text='인식된 부제')
        self.tree.heading('target_place', text='매핑 체크리스트 장소')
        self.tree.heading('status', text='상태')
        self.tree.heading('paras', text='문단')

        self.tree.column('idx', width=34, anchor='center')
        self.tree.column('raw_title', width=180)
        self.tree.column('subtitle', width=165)
        self.tree.column('target_place', width=215)
        self.tree.column('status', width=130, anchor='center')
        self.tree.column('paras', width=45, anchor='center')

        vsb = ttk.Scrollbar(right_frame, orient='vertical', command=self.tree.yview)
        self.tree.configure(yscrollcommand=vsb.set)
        self.tree.pack(side='top', fill='both', expand=True, padx=8, pady=(6, 4))
        vsb.place(in_=self.tree, relx=1.0, rely=0, relheight=1.0, anchor='ne')
        self.tree.bind('<<TreeviewSelect>>', self.on_row_select)

        edit_bar = ttk.Frame(right_frame)
        edit_bar.pack(fill='x', padx=8, pady=(2, 4))
        ttk.Label(edit_bar, text='연결:').pack(side='left')
        self.target_combo = ttk.Combobox(edit_bar, textvariable=self.target_var, width=28, state='readonly')
        self.target_combo.pack(side='left', padx=4, fill='x', expand=True)
        ttk.Label(edit_bar, text='(신규:').pack(side='left')
        self.new_day_combo = ttk.Combobox(edit_bar, textvariable=self.new_day_var, values=DEFAULT_DAYS_LIST, width=14, state='readonly')
        self.new_day_combo.pack(side='left', padx=2)
        self.new_type_combo = ttk.Combobox(edit_bar, textvariable=self.new_type_var, values=DEFAULT_PLACE_TYPES, width=9, state='readonly')
        self.new_type_combo.pack(side='left', padx=2)
        ttk.Label(edit_bar, text=')').pack(side='left')
        ttk.Button(edit_bar, text='적용', command=self.apply_row_mapping).pack(side='left', padx=6)

        edit_opt_bar = ttk.Frame(right_frame)
        edit_opt_bar.pack(fill='x', padx=8, pady=(0, 6))
        ttk.Checkbutton(
            edit_opt_bar,
            text='드롭다운·매칭에 체크리스트 외 항목(맛집/숙소)도 포함',
            variable=self.show_all_places_var,
            command=self.update_target_combo_values,
        ).pack(side='left')

        # 3) 실행 옵션 및 로그
        bot_frame = ttk.LabelFrame(self.root, text='3. MP3 생성 및 코드 반영 실행')
        bot_frame.pack(fill='both', expand=False, **pad)

        opt_row = ttk.Frame(bot_frame)
        opt_row.pack(fill='x', padx=8, pady=6)
        ttk.Label(opt_row, text='음성:').pack(side='left')
        voice_menu = ttk.Combobox(opt_row, values=[v[1] for v in VOICES], width=32, state='readonly')
        voice_menu.current(0)
        voice_menu.bind('<<ComboboxSelected>>', lambda e: self.voice_var.set(VOICES[voice_menu.current()][0]))
        voice_menu.pack(side='left', padx=6)

        ttk.Checkbutton(opt_row, text='index.html · sw.js 캐시 버전 자동 갱신', variable=self.bump_cache_var).pack(side='left', padx=10)
        ttk.Checkbutton(opt_row, text='완료 후 Git Commit & Push 실행', variable=self.git_push_var).pack(side='left', padx=6)

        self.run_btn = ttk.Button(opt_row, text='▶ MP3 생성 및 코드 반영 실행', command=self.start_build)
        self.run_btn.pack(side='right')

        self.progress = ttk.Progressbar(bot_frame, mode='determinate')
        self.progress.pack(fill='x', padx=8, pady=(0, 6))

        self.log_box = scrolledtext.ScrolledText(bot_frame, height=7, font=('Consolas', 9), state='disabled', bg='#111', fg='#e5e5e5')
        self.log_box.pack(fill='x', padx=8, pady=(0, 8))

    def log(self, msg):
        self.log_queue.put(msg)

    def drain_logs(self):
        while not self.log_queue.empty():
            msg = self.log_queue.get_nowait()
            self.log_box.configure(state='normal')
            self.log_box.insert('end', msg + '\n')
            self.log_box.see('end')
            self.log_box.configure(state='disabled')
        self.root.after(120, self.drain_logs)

    def choose_repo(self):
        chosen = filedialog.askdirectory(initialdir=self.repo_var.get())
        if chosen:
            self.repo_var.set(os.path.normpath(chosen))
            self.reload_repo_data()

    def get_repo_mtimes(self, repo):
        p1 = os.path.join(repo, 'italy', 'italy_data.js')
        p2 = os.path.join(repo, 'italy', 'audio_guides.js')
        m1 = os.path.getmtime(p1) if os.path.exists(p1) else 0.0
        m2 = os.path.getmtime(p2) if os.path.exists(p2) else 0.0
        return (m1, m2)

    def on_window_focus(self, _event=None):
        if self.is_running:
            return
        repo = self.repo_var.get().strip()
        cur_mtimes = self.get_repo_mtimes(repo)
        if cur_mtimes != (0.0, 0.0) and cur_mtimes != self.last_mtimes:
            self.reload_repo_data(auto_triggered=True)

    def get_candidate_places(self):
        if self.show_all_places_var.get():
            return self.schema['places']
        return self.schema['checklist_places']

    def update_target_combo_values(self):
        candidates = self.get_candidate_places()
        # 미연결 항목을 앞쪽에 배치해 수동 선택 시 찾기 쉽게 구성
        missing_names = [p['name'] for p in candidates if p['name'] not in self.existing_guides]
        done_names = [p['name'] for p in candidates if p['name'] in self.existing_guides]
        combo_vals = ['[🆕 체크리스트에 신규 장소로 추가]', '[⏭️ 이번 실행에서 제외]'] + missing_names + done_names
        self.target_combo['values'] = combo_vals

    def refresh_checklist_tree(self):
        for row in self.checklist_tree.get_children():
            self.checklist_tree.delete(row)

        filt = self.checklist_filter_var.get()
        for i, ent in enumerate(self.checklist_entries):
            if filt == '전체 미연결':
                if ent['has_audio']:
                    continue
            elif filt == '전체 체크리스트':
                pass
            elif filt.startswith('[미연결] '):
                grp = filt[len('[미연결] '):]
                if ent['group'] != grp or ent['has_audio']:
                    continue
            else:
                if ent['group'] != filt:
                    continue

            state_text = '✅ 완료' if ent['has_audio'] else '⏳ 미연결'
            self.checklist_tree.insert('', 'end', iid=f"chk_{i}", values=(ent['group'], ent['name'], state_text))

    def reload_repo_data(self, auto_triggered=False):
        repo = self.repo_var.get().strip()
        italy_data_path = os.path.join(repo, 'italy', 'italy_data.js')
        guide_js_path = os.path.join(repo, 'italy', 'audio_guides.js')
        if not os.path.exists(italy_data_path):
            self.log(f'[경고] italy_data.js를 찾을 수 없습니다: {italy_data_path}')
            return
        try:
            self.schema = load_repo_schema(italy_data_path)
            self.places = self.schema['places']
            self.existing_guides = load_audio_guides(guide_js_path)
            self.checklist_entries = build_missing_checklist_entries(self.schema, self.existing_guides)
            self.last_mtimes = self.get_repo_mtimes(repo)

            # 동적 콤보박스 갱신
            self.new_day_combo['values'] = self.schema['groups']
            if self.new_day_var.get() not in self.schema['groups'] and self.schema['groups']:
                self.new_day_var.set(self.schema['groups'][-1])
            self.new_type_combo['values'] = self.schema['place_types']
            if self.new_type_var.get() not in self.schema['place_types'] and self.schema['place_types']:
                self.new_type_var.set(self.schema['place_types'][0])

            missing_entries = [e for e in self.checklist_entries if not e['has_audio']]
            missing_groups = []
            for g in self.schema['groups']:
                cnt = sum(1 for e in missing_entries if e['group'] == g)
                if cnt > 0:
                    missing_groups.append(f'[미연결] {g}')

            filter_options = ['전체 미연결', '전체 체크리스트'] + missing_groups + self.schema['groups']
            self.checklist_filter_combo['values'] = filter_options
            if self.checklist_filter_var.get() not in filter_options:
                self.checklist_filter_var.set('전체 미연결')

            self.missing_summary_var.set(f'미연결 {len(missing_entries)} / 전체 {len(self.checklist_entries)}')
            self.update_target_combo_values()
            self.refresh_checklist_tree()

            prefix = '[자동 감지]' if auto_triggered else '[준비]'
            self.log(
                f'{prefix} 체크리스트 {len(self.checklist_entries)}개 '
                f'(오디오 완료 {len(self.checklist_entries) - len(missing_entries)}개 · '
                f'미연결 {len(missing_entries)}개) · 그룹 {len(self.schema["groups"])}개 로드'
            )
            if self.parsed_items and not auto_triggered:
                self.analyze_input()
        except Exception as e:
            messagebox.showerror('로드 오류', f'데이터 읽기 실패: {e}')

    def assign_checklist_to_selected_row(self):
        chk_sel = self.checklist_tree.selection()
        if not chk_sel:
            messagebox.showinfo('안내', '왼쪽 체크리스트 목록에서 연결할 항목을 먼저 선택하세요.')
            return
        if self.selected_idx is None or self.selected_idx >= len(self.parsed_items):
            messagebox.showinfo('안내', '오른쪽 원고 매칭 표에서 연결할 원고 행을 먼저 선택하세요.')
            return
        idx = int(chk_sel[0].replace('chk_', ''))
        entry = self.checklist_entries[idx]
        self.target_var.set(entry['name'])
        self.apply_row_mapping()

    def insert_missing_template(self):
        filt = self.checklist_filter_var.get()
        if filt.startswith('[미연결] '):
            target_group = filt[len('[미연결] '):]
            targets = [e for e in self.checklist_entries if not e['has_audio'] and e['group'] == target_group]
            header = f'# {target_group} 오디오 가이드'
        elif filt in self.schema['groups']:
            targets = [e for e in self.checklist_entries if not e['has_audio'] and e['group'] == filt]
            header = f'# {filt} 오디오 가이드'
        else:
            targets = [e for e in self.checklist_entries if not e['has_audio']]
            header = '# 오디오 미연결 체크리스트 원고'

        if not targets:
            messagebox.showinfo('안내', '현재 필터에 오디오 미연결 항목이 없습니다.')
            return

        lines = [header, '']
        num = 1
        for ent in targets:
            name = ent['name']
            if any(name.endswith(k) for k in SPECIAL_BOOKEND_TITLES):
                lines.append(f'## {name}')
            else:
                lines.append(f'## {num}. {name}')
                num += 1
            if ent.get('meta'):
                lines.append(f'### {ent["meta"]}')
            lines.append('')
            lines.append('(여기에 오디오 가이드 대본 문단을 입력하세요.)')
            lines.append('')
            lines.append('---')
            lines.append('')

        template_text = '\n'.join(lines)
        self.text_input.delete('1.0', 'end')
        self.text_input.insert('1.0', template_text)
        self.file_label_var.set(f'미연결 템플릿 ({len(targets)}개)')
        self.log(f'[템플릿] 미연결 항목 {len(targets)}개 원고 뼈대를 입력창에 삽입했습니다.')

    def open_file(self):
        path = filedialog.askopenfilename(
            filetypes=[('Markdown / Text', '*.md *.txt'), ('All Files', '*.*')]
        )
        if not path:
            return
        with open(path, 'r', encoding='utf-8-sig') as f:
            content = f.read()
        self.text_input.delete('1.0', 'end')
        self.text_input.insert('1.0', content)
        self.file_label_var.set(os.path.basename(path))
        self.analyze_input()

    def paste_clipboard(self):
        try:
            clip = self.root.clipboard_get()
        except tk.TclError:
            messagebox.showinfo('안내', '클립보드에 텍스트가 없습니다.')
            return
        self.text_input.delete('1.0', 'end')
        self.text_input.insert('1.0', clip)
        self.file_label_var.set('클립보드에서 붙여넣은 원고')
        self.analyze_input()

    def clear_text(self):
        self.text_input.delete('1.0', 'end')
        self.file_label_var.set('선택된 파일 없음 (.md / .txt 열기 또는 아래에 직접 붙여넣기)')
        self.parsed_items = []
        self.refresh_tree()

    def analyze_input(self):
        raw = self.text_input.get('1.0', 'end').strip()
        if not raw:
            messagebox.showinfo('안내', '먼저 .md/.txt 파일을 열거나 원고 내용을 붙여넣어 주세요.')
            return
        if not self.places:
            self.reload_repo_data()

        sections = parse_manuscript(raw)
        if not sections:
            messagebox.showwarning('파싱 실패', '인식된 장소 원고가 없습니다. 제목과 본문 형식을 확인해 주세요.')
            return

        candidates = self.get_candidate_places()
        shared_sn = self.schema['shared_search_names']
        used_targets = set()

        self.parsed_items = []
        for sec in sections:
            matched_name, match_kind = smart_match_place(
                sec['clean_title'],
                sec['subtitle'],
                candidates,
                self.existing_guides,
                shared_search_names=shared_sn,
                doc_context=sec.get('doc_context', ''),
                used_targets=used_targets,
            )
            if matched_name:
                used_targets.add(matched_name)
                target = matched_name
                if matched_name in self.existing_guides:
                    status = f'♻️ 기존 덮어쓰기 ({match_kind})'
                elif match_kind == 'exact':
                    status = '✅ 완전 일치'
                else:
                    status = f'🟡 유사 매핑 ({match_kind})'
            else:
                target = '[🆕 체크리스트에 신규 장소로 추가]'
                status = '🆕 신규 장소 필요'

            self.parsed_items.append({
                'title': sec['title'],
                'clean_title': sec['clean_title'],
                'subtitle': sec['subtitle'],
                'paragraphs': sec['paragraphs'],
                'timeline': sec.get('timeline'),
                'pause_count': sec.get('pause_count', 0),
                'target': target,
                'status': status,
                'new_day': self.new_day_var.get(),
                'new_type': self.new_type_var.get(),
            })

        self.refresh_tree()
        total_pauses = sum(it.get('pause_count', 0) for it in self.parsed_items)
        pause_msg = f' · 무음 정지 구간 {total_pauses}회 적용' if total_pauses else ''
        self.log(f'[분석] 총 {len(self.parsed_items)}개 항목 파싱 완료{pause_msg} — 매칭 표를 확인한 뒤 실행하세요.')

    def refresh_tree(self):
        for row in self.tree.get_children():
            self.tree.delete(row)
        for i, item in enumerate(self.parsed_items):
            self.tree.insert('', 'end', iid=str(i), values=(
                i + 1,
                item['clean_title'],
                item['subtitle'][:40],
                item['target'],
                item['status'],
                len(item['paragraphs']),
            ))

    def on_row_select(self, _event=None):
        sel = self.tree.selection()
        if not sel:
            return
        idx = int(sel[0])
        self.selected_idx = idx
        item = self.parsed_items[idx]
        self.target_var.set(item['target'])
        self.new_day_var.set(item['new_day'])
        self.new_type_var.set(item['new_type'])

    def apply_row_mapping(self):
        if self.selected_idx is None or self.selected_idx >= len(self.parsed_items):
            return
        item = self.parsed_items[self.selected_idx]
        chosen = self.target_var.get()
        item['target'] = chosen
        item['new_day'] = self.new_day_var.get()
        item['new_type'] = self.new_type_var.get()
        if chosen == '[⏭️ 이번 실행에서 제외]':
            item['status'] = '⏭️ 제외됨'
        elif chosen == '[🆕 체크리스트에 신규 장소로 추가]':
            item['status'] = f'🆕 신규 ({item["new_day"]})'
        elif chosen in self.existing_guides:
            item['status'] = '♻️ 수동 선택 (덮어쓰기)'
        else:
            item['status'] = '✅ 수동 연결'
        self.refresh_tree()

    def start_build(self):
        if self.is_running:
            return
        if not self.parsed_items:
            self.analyze_input()
            if not self.parsed_items:
                return

        active_items = [it for it in self.parsed_items if it['target'] != '[⏭️ 이번 실행에서 제외]']
        if not active_items:
            messagebox.showinfo('안내', '실행할 항목이 없습니다.')
            return

        self.is_running = True
        self.run_btn.configure(state='disabled')
        self.progress['value'] = 0
        self.progress['maximum'] = len(active_items)

        threading.Thread(target=self.run_pipeline, args=(active_items,), daemon=True).start()

    def run_pipeline(self, active_items):
        repo = self.repo_var.get().strip()
        audio_dir = os.path.join(repo, 'italy', 'audio')
        guide_js_path = os.path.join(repo, 'italy', 'audio_guides.js')
        italy_data_path = os.path.join(repo, 'italy', 'italy_data.js')
        voice = self.voice_var.get()

        try:
            os.makedirs(audio_dir, exist_ok=True)
            guides = load_audio_guides(guide_js_path)
            before_count = len(guides)
            next_idx = next_audio_index(audio_dir)

            new_places_to_add = []
            plan = []
            for item in active_items:
                if item['target'] == '[🆕 체크리스트에 신규 장소로 추가]':
                    place_key = item['clean_title']
                    new_places_to_add.append({
                        'name': place_key,
                        'searchName': item['subtitle'] or place_key,
                        'type': item['new_type'],
                        'days': [item['new_day']],
                        'checklist': item['new_type'] == 'artwork' or item['new_day'] in self.schema['collection_keys'],
                        'description': item['subtitle'] or f'{place_key} 오디오 가이드',
                    })
                else:
                    place_key = item['target']

                existing_entry = guides.get(place_key)
                if existing_entry and existing_entry.get('audioSrc'):
                    rel_src = existing_entry['audioSrc']
                else:
                    slug = make_audio_slug(place_key, item['subtitle'])
                    rel_src = f'audio/{next_idx:02d}_{slug}.mp3'
                    next_idx += 1

                plan.append((item, place_key, rel_src))

            if new_places_to_add:
                append_places_to_italy_data(italy_data_path, new_places_to_add, collection_keys=self.schema['collection_keys'])
                self.log(f'[체크리스트 추가] italy_data.js에 신규 {len(new_places_to_add)}개 장소 등록')

            self.log(f'[음성 생성 시작] 총 {len(plan)}개 · 음성={voice}')

            async def run_all():
                sem = asyncio.Semaphore(4)
                completed = 0

                async def worker(it, pkey, rel_src):
                    nonlocal completed
                    out_path = os.path.join(repo, 'italy', rel_src)
                    size_b, dur, para_times = await synth_one(sem, it, out_path, voice)
                    completed += 1
                    self.root.after(0, lambda v=completed: self.progress.configure(value=v))
                    self.log(f'  [OK {completed}/{len(plan)}] {pkey} -> {rel_src} ({size_b/1024:.1f} KB, {dur:.1f}s)')
                    return it, pkey, rel_src, dur, para_times

                return await asyncio.gather(*(worker(it, pk, rs) for it, pk, rs in plan))

            results = asyncio.run(run_all())

            added_keys = []
            for it, pkey, rel_src, dur, para_times in results:
                out_path = os.path.join(repo, 'italy', rel_src)
                if not os.path.exists(out_path):
                    raise RuntimeError(f'MP3 파일 생성 확인 실패: {out_path}')
                if len(para_times) != len(it['paragraphs']):
                    raise RuntimeError(f'타임스탬프 개수 불일치: {pkey}')

                guides[pkey] = {
                    'title': it['title'],
                    'displayTitle': pkey,
                    'subtitle': it['subtitle'],
                    'paragraphs': it['paragraphs'],
                    'audioSrc': rel_src,
                    'duration': dur,
                    'paraTimes': para_times,
                }
                added_keys.append(pkey)

            header = (
                "// ═══════════════════════════════════════════════════════════════════════════\n"
                f"// 🎧 ITALY AUDIO GUIDES - 체크리스트 오디오 가이드 원고 + MP3 메타 (총 {len(guides)}개 장소)\n"
                "// ═══════════════════════════════════════════════════════════════════════════\n\n"
                "const AUDIO_GUIDES = "
            )
            with open(guide_js_path, 'w', encoding='utf-8') as f:
                f.write(header + json.dumps(guides, ensure_ascii=False, indent=2) + ';\n')

            self.log(f'[저장 완료] audio_guides.js ({before_count}개 -> {len(guides)}개, 신규/갱신 {len(added_keys)}개 검증 통과)')

            if self.bump_cache_var.get():
                new_v, new_sw = bump_cache_versions(repo)
                self.log(f'[캐시 갱신] index.html ?v={new_v} | sw.js {new_sw}')

            if self.git_push_var.get():
                self.log('[Git] 스테이징 및 커밋/푸시 진행 중...')
                git_targets = ['italy/audio', 'italy/audio_guides.js', 'italy/italy_data.js', 'italy/index.html', 'sw.js']
                subprocess.run(['git', 'add'] + git_targets, cwd=repo, check=True)
                msg = f'feat(italy): update audio guides ({len(added_keys)} places)'
                subprocess.run(['git', 'commit', '-m', msg], cwd=repo, check=True)
                subprocess.run(['git', 'push'], cwd=repo, check=True)
                self.log('[Git 완료] 원격 저장소 푸시까지 성공했습니다.')

            self.root.after(0, lambda: self.reload_repo_data(auto_triggered=True))
            self.root.after(0, lambda: messagebox.showinfo('완료', f'{len(added_keys)}개 장소 오디오 가이드 반영이 완료되었습니다!'))
        except Exception as e:
            self.log(f'[오류] {e}')
            self.root.after(0, lambda err=str(e): messagebox.showerror('실행 오류', err))
        finally:
            self.is_running = False
            self.root.after(0, lambda: self.run_btn.configure(state='normal'))


def main():
    root = tk.Tk()
    AudioBuilderApp(root)
    root.mainloop()


if __name__ == '__main__':
    main()
