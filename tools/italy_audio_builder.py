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
from tkinter import filedialog, messagebox, scrolledtext, ttk

import edge_tts

DEFAULT_VOICE = 'ko-KR-SunHiNeural'
VOICES = [
    ('ko-KR-SunHiNeural', '차분한 여성 (ko-KR-SunHiNeural)'),
    ('ko-KR-InJoonNeural', '차분한 남성 (ko-KR-InJoonNeural)'),
]
PLACE_TYPES = ['landmark', 'church', 'viewpoint', 'square', 'transport']
DAYS_LIST = ['DAY 1', 'DAY 2', 'DAY 3', 'DAY 4', 'DAY 5', 'DAY 6']

TRAILING_NOTE_KEYWORDS = ('여행 당일 동선', '관람 확인 메모', '참고 메모', '체크 포인트')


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
def clean_heading_title(line):
    t = re.sub(r'^#+\s*', '', line).strip()
    t = t.strip('*').strip()
    t_no_num = re.sub(r'^\d+\s*[.)]\s*', '', t).strip()
    return t, t_no_num


def is_numbered_heading(line):
    return bool(re.match(r'^#{1,3}\s*\d+\s*[.)]\s+\S', line))


def is_plain_numbered_heading(line):
    return bool(re.match(r'^\d+\s*[.)]\s+\S', line)) and len(line) < 70


def is_subtitle_line(line):
    if line.startswith('#'):
        return True
    if line.startswith('**') and line.endswith('**') and len(line) >= 5:
        return True
    return False


def strip_subtitle_markup(line):
    s = re.sub(r'^#+\s*', '', line).strip()
    if s.startswith('**') and s.endswith('**'):
        s = s[2:-2].strip()
    return s


def parse_single_block(block_text):
    lines = [l.rstrip() for l in block_text.splitlines()]
    non_empty_indices = [i for i, l in enumerate(lines) if l.strip() and not re.match(r'^-{3,}$', l.strip())]
    if not non_empty_indices:
        return None

    first_i = non_empty_indices[0]
    full_title, clean_title = clean_heading_title(lines[first_i])

    if not clean_title:
        return None

    # 부록/메모 섹션 제외
    if not re.match(r'^\d+\s*[.)]', full_title) and any(k in clean_title for k in TRAILING_NOTE_KEYWORDS):
        return None

    cursor = first_i + 1
    subtitle = ''

    # 바로 다음 비어있지 않은 줄이 부제(##, ###, **...**)인지 확인
    next_idx = next((i for i in non_empty_indices if i > first_i), None)
    if next_idx is not None and is_subtitle_line(lines[next_idx].strip()):
        subtitle = strip_subtitle_markup(lines[next_idx].strip())
        cursor = next_idx + 1

    body_lines = []
    for l in lines[cursor:]:
        if re.match(r'^-{3,}$', l.strip()):
            continue
        body_lines.append(l)

    body_text = '\n'.join(body_lines).strip()
    paragraphs = [p.strip() for p in re.split(r'\n\s*\n', body_text) if p.strip()]

    # 만약 부제 없이 줄바꿈 없이 바로 본문이 나온 경우 처리
    if not paragraphs:
        return None

    return {
        'title': full_title,
        'clean_title': clean_title,
        'subtitle': subtitle,
        'paragraphs': paragraphs,
    }


def parse_manuscript(raw_text):
    text = raw_text.lstrip('\ufeff').replace('\r\n', '\n').replace('\r', '\n').strip()
    if not text:
        return []

    lines = text.split('\n')

    # 패턴 1: 마크다운 번호 헤딩 (# 1., ## 1., ### 1.)이 존재하는 경우
    numbered_idxs = [i for i, l in enumerate(lines) if is_numbered_heading(l.strip())]
    if numbered_idxs:
        # 첫 번호 헤딩 이전의 인트로 제거
        lines = lines[numbered_idxs[0]:]
        blocks = []
        current = []
        for l in lines:
            if is_numbered_heading(l.strip()) and current:
                blocks.append('\n'.join(current))
                current = [l]
            else:
                current.append(l)
        if current:
            blocks.append('\n'.join(current))

        results = []
        for b in blocks:
            # 블록 안에 --- 가 있으면 그 뒤 부록 제거
            if '\n---' in b:
                b = b.split('\n---')[0]
            parsed = parse_single_block(b)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 2: 마크다운 # 없이 '1. 장소명' 형태가 2개 이상 있는 순수 txt 원고
    plain_idxs = [i for i, l in enumerate(lines) if is_plain_numbered_heading(l.strip())]
    if len(plain_idxs) >= 2:
        lines = lines[plain_idxs[0]:]
        blocks = []
        current = []
        for l in lines:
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
            parsed = parse_single_block(b)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 3: 번호는 없지만 --- 구분선으로 여러 개 나뉘었거나 단일 원고인 경우
    if re.search(r'(?m)^-{3,}$', text):
        raw_blocks = [b.strip() for b in re.split(r'(?m)^-{3,}$', text) if b.strip()]
        results = []
        for b in raw_blocks:
            parsed = parse_single_block(b)
            if parsed:
                results.append(parsed)
        return results

    # 패턴 4: 번호·구분선 없는 단일 원고 (예: # 플로제 곤돌라)
    parsed = parse_single_block(text)
    return [parsed] if parsed else []


# ─────────────────────────────────────────────────────────────
# 2. italy_data.js & audio_guides.js 로더 / 4단계 스마트 매칭
# ─────────────────────────────────────────────────────────────
def load_places_from_italy_data(italy_data_path):
    with open(italy_data_path, 'r', encoding='utf-8') as f:
        src = f.read()

    m = re.search(r'const\s+PLACES\s*=\s*\[', src)
    if not m:
        raise ValueError('italy_data.js에서 PLACES 배열을 찾을 수 없습니다.')

    arr_start = m.end()
    # PLACES 배열 끝 찾기 (문자열/주석 무시)
    depth = 1
    i = arr_start
    in_str = None
    in_line_comment = False
    in_block_comment = False
    n = len(src)
    arr_end = n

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
                    arr_end = i
                    break
        i += 1

    arr_body = src[arr_start:arr_end]
    places = []
    # 최상위 { ... } 객체 추출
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
                    block = arr_body[obj_start:j + 1]
                    name_m = re.search(r'\bname\s*:\s*(["\'])(.*?)\1', block)
                    if name_m:
                        sname_m = re.search(r'\bsearchName\s*:\s*(["\'])(.*?)\1', block)
                        type_m = re.search(r'\btype\s*:\s*(["\'])(.*?)\1', block)
                        days_m = re.search(r'\bdays\s*:\s*\[(.*?)\]', block, re.S)
                        days = re.findall(r'["\']([^"\']+)["\']', days_m.group(1)) if days_m else []
                        places.append({
                            'name': name_m.group(2),
                            'searchName': sname_m.group(2) if sname_m else '',
                            'type': type_m.group(2) if type_m else 'landmark',
                            'days': days,
                        })
                    obj_start = -1
        j += 1

    return places, arr_end


def norm_place_name(s):
    # 공백, 특수기호, 흔한 접속 조사 정리
    s = s.lower()
    s = re.sub(r'\s+', '', s)
    s = re.sub(r'[·•—\-&(),.\'"`]', '', s)
    return s


def norm_no_particles(s):
    # 단어 경계의 접속사 과/와 제거 후 정규화
    s = re.sub(r'(?<=[가-힣])(?:과|와)\s+', ' ', s)
    return norm_place_name(s)


def smart_match_place(clean_title, subtitle, places, existing_guides=None):
    # 0단계: 기존 AUDIO_GUIDES의 title/displayTitle과 일치하면 해당 키 반환
    if existing_guides:
        target_n = norm_no_particles(clean_title)
        for k, g in existing_guides.items():
            g_title = re.sub(r'^\d+\s*[.)]\s*', '', str(g.get('title', ''))).strip()
            if g_title and norm_no_particles(g_title) == target_n:
                return k, 'alias'

    # 1단계: 완전 일치
    for p in places:
        if p['name'] == clean_title:
            return p['name'], 'exact'

    # 2단계: 정규화 일치 (괄호·띄어쓰기·특수문자·접속사 과/와 무시)
    target_n1 = norm_place_name(clean_title)
    target_n2 = norm_no_particles(clean_title)
    for p in places:
        pn1 = norm_place_name(p['name'])
        pn2 = norm_no_particles(p['name'])
        if target_n1 == pn1 or target_n2 == pn2 or target_n2 == pn1:
            return p['name'], 'normalized'

    # 3단계: 유사도 + 영문 부제/접두 포함 매칭
    best_name = None
    best_score = 0.0
    sub_norm = norm_place_name(subtitle or '')

    for p in places:
        pn = norm_place_name(p['name'])
        # 괄호 제거한 기본 이름과도 비교
        base_p = norm_place_name(re.sub(r'\([^)]*\)', '', p['name']))
        s1 = difflib.SequenceMatcher(None, target_n2, pn).ratio()
        s2 = difflib.SequenceMatcher(None, target_n2, base_p).ratio() if base_p else 0.0
        score = max(s1, s2)

        if target_n2 and (target_n2 in pn or pn in target_n2):
            score = max(score, 0.88)

        if sub_norm and p['searchName']:
            sn = norm_place_name(p['searchName'])
            sub_sim = difflib.SequenceMatcher(None, sub_norm, sn).ratio()
            if sub_norm in sn or sn in sub_norm:
                sub_sim = max(sub_sim, 0.9)
            score = max(score, sub_sim * 0.96)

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


async def synth_one(sem, item, out_path, voice):
    async with sem:
        paras = item['paragraphs']
        text = '\n\n'.join(paras)
        c = edge_tts.Communicate(text, voice, rate='+0%', boundary='WordBoundary')
        audio_bytes = bytearray()
        events = []
        async for ch in c.stream():
            if ch['type'] == 'audio':
                audio_bytes.extend(ch['data'])
            elif ch['type'] == 'WordBoundary':
                events.append(ch)

        with open(out_path, 'wb') as f:
            f.write(audio_bytes)

        para_times = map_word_events_to_paragraphs(paras, events)
        duration = round((len(audio_bytes) * 8) / 48000, 2)
        last_ev_end = round((events[-1]['offset'] + events[-1]['duration']) / 1e7, 2) if events else duration
        return len(audio_bytes), round(max(duration, last_ev_end), 2), para_times


# ─────────────────────────────────────────────────────────────
# 4. 코드 반영 (italy_data.js, audio_guides.js, index.html, sw.js)
# ─────────────────────────────────────────────────────────────
def append_places_to_italy_data(italy_data_path, new_places):
    if not new_places:
        return
    with open(italy_data_path, 'r', encoding='utf-8') as f:
        src = f.read()
    _, arr_end = load_places_from_italy_data(italy_data_path)

    snippets = []
    for np in new_places:
        esc = lambda v: str(v).replace('\\', '\\\\').replace('"', '\\"')
        days_js = ', '.join(f'"{esc(d)}"' for d in np['days'])
        snippets.append(
            f'  ,{{\n'
            f'    name: "{esc(np["name"])}",\n'
            f'    searchName: "{esc(np["searchName"])}",\n'
            f'    rating: "🎧 오디오 가이드",\n'
            f'    price: "현장 확인",\n'
            f'    hours: "일정 확인",\n'
            f'    type: "{esc(np["type"])}",\n'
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
        # 기존 버전 suffix 계산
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
        self.root.title('🎧 Italy Audio Guide Builder (EXE)')
        self.root.geometry('1080x820')
        self.root.minsize(920, 700)

        self.log_queue = queue.Queue()
        self.places = []
        self.existing_guides = {}
        self.parsed_items = []
        self.is_running = False

        default_repo = self.detect_default_repo()
        self.repo_var = tk.StringVar(value=default_repo)
        self.file_label_var = tk.StringVar(value='선택된 파일 없음 (.md / .txt 열기 또는 아래에 직접 붙여넣기)')
        self.voice_var = tk.StringVar(value=VOICES[0][0])
        self.bump_cache_var = tk.BooleanVar(value=True)
        self.git_push_var = tk.BooleanVar(value=False)

        self.target_var = tk.StringVar()
        self.new_day_var = tk.StringVar(value='DAY 5')
        self.new_type_var = tk.StringVar(value='landmark')
        self.selected_idx = None

        self.build_ui()
        self.reload_repo_data()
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

        # 1) 프로젝트 경로
        top_frame = ttk.LabelFrame(self.root, text='1. 프로젝트 경로 및 원고 입력 (.md / .txt / 붙여넣기)')
        top_frame.pack(fill='x', **pad)

        row1 = ttk.Frame(top_frame)
        row1.pack(fill='x', padx=8, pady=6)
        ttk.Label(row1, text='저장소 폴더:').pack(side='left')
        ttk.Entry(row1, textvariable=self.repo_var, width=56).pack(side='left', padx=6, fill='x', expand=True)
        ttk.Button(row1, text='폴더 찾기', command=self.choose_repo).pack(side='left', padx=2)
        ttk.Button(row1, text='새로고침', command=self.reload_repo_data).pack(side='left', padx=2)

        row2 = ttk.Frame(top_frame)
        row2.pack(fill='x', padx=8, pady=(0, 6))
        ttk.Button(row2, text='📂 .md / .txt 파일 열기', command=self.open_file).pack(side='left')
        ttk.Button(row2, text='📋 클립보드 붙여넣기', command=self.paste_clipboard).pack(side='left', padx=6)
        ttk.Button(row2, text='🧹 입력 지우기', command=self.clear_text).pack(side='left')
        ttk.Label(row2, textvariable=self.file_label_var, foreground='#555').pack(side='left', padx=10)
        ttk.Button(row2, text='🔍 원고 분석 · 자동 매칭', command=self.analyze_input).pack(side='right')

        self.text_input = scrolledtext.ScrolledText(top_frame, height=10, font=('Malgun Gothic', 9))
        self.text_input.pack(fill='x', padx=8, pady=(0, 8))

        # 2) 매칭 확인 표
        mid_frame = ttk.LabelFrame(self.root, text='2. 파싱 결과 및 체크리스트 매칭 확인 (행을 클릭하면 매핑 수정 가능)')
        mid_frame.pack(fill='both', expand=True, **pad)

        cols = ('idx', 'raw_title', 'subtitle', 'target_place', 'status', 'paras')
        self.tree = ttk.Treeview(mid_frame, columns=cols, show='headings', height=8)
        self.tree.heading('idx', text='#')
        self.tree.heading('raw_title', text='원고 제목')
        self.tree.heading('subtitle', text='인식된 부제')
        self.tree.heading('target_place', text='매핑 체크리스트 장소')
        self.tree.heading('status', text='상태')
        self.tree.heading('paras', text='문단')

        self.tree.column('idx', width=40, anchor='center')
        self.tree.column('raw_title', width=210)
        self.tree.column('subtitle', width=220)
        self.tree.column('target_place', width=250)
        self.tree.column('status', width=140, anchor='center')
        self.tree.column('paras', width=55, anchor='center')

        vsb = ttk.Scrollbar(mid_frame, orient='vertical', command=self.tree.yview)
        self.tree.configure(yscrollcommand=vsb.set)
        self.tree.pack(side='top', fill='both', expand=True, padx=8, pady=(6, 4))
        vsb.place(in_=self.tree, relx=1.0, rely=0, relheight=1.0, anchor='ne')
        self.tree.bind('<<TreeviewSelect>>', self.on_row_select)

        # 선택 행 편집 바
        edit_bar = ttk.Frame(mid_frame)
        edit_bar.pack(fill='x', padx=8, pady=(2, 8))
        ttk.Label(edit_bar, text='선택 항목 연결:').pack(side='left')
        self.target_combo = ttk.Combobox(edit_bar, textvariable=self.target_var, width=36, state='readonly')
        self.target_combo.pack(side='left', padx=6)
        ttk.Label(edit_bar, text='(신규 시 DAY:').pack(side='left')
        ttk.Combobox(edit_bar, textvariable=self.new_day_var, values=DAYS_LIST, width=7, state='readonly').pack(side='left', padx=2)
        ttk.Label(edit_bar, text='구분:').pack(side='left')
        ttk.Combobox(edit_bar, textvariable=self.new_type_var, values=PLACE_TYPES, width=10, state='readonly').pack(side='left', padx=2)
        ttk.Label(edit_bar, text=')').pack(side='left')
        ttk.Button(edit_bar, text='적용', command=self.apply_row_mapping).pack(side='left', padx=8)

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

        self.log_box = scrolledtext.ScrolledText(bot_frame, height=8, font=('Consolas', 9), state='disabled', bg='#111', fg='#e5e5e5')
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

    def reload_repo_data(self):
        repo = self.repo_var.get().strip()
        italy_data_path = os.path.join(repo, 'italy', 'italy_data.js')
        guide_js_path = os.path.join(repo, 'italy', 'audio_guides.js')
        if not os.path.exists(italy_data_path):
            self.log(f'[경고] italy_data.js를 찾을 수 없습니다: {italy_data_path}')
            return
        try:
            self.places, _ = load_places_from_italy_data(italy_data_path)
            self.existing_guides = load_audio_guides(guide_js_path)
            combo_vals = ['[🆕 체크리스트에 신규 장소로 추가]', '[⏭️ 이번 실행에서 제외]'] + [p['name'] for p in self.places]
            self.target_combo['values'] = combo_vals
            self.log(f'[준비] PLACES {len(self.places)}개 · 기존 오디오 가이드 {len(self.existing_guides)}개 로드 완료')
        except Exception as e:
            messagebox.showerror('로드 오류', f'데이터 읽기 실패: {e}')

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

        self.parsed_items = []
        for sec in sections:
            matched_name, match_kind = smart_match_place(sec['clean_title'], sec['subtitle'], self.places, self.existing_guides)
            if matched_name:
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
                'target': target,
                'status': status,
                'new_day': self.new_day_var.get(),
                'new_type': 'landmark',
            })

        self.refresh_tree()
        self.log(f'[분석] 총 {len(self.parsed_items)}개 장소 파싱 완료 — 매칭 표를 확인한 뒤 실행하세요.')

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
                        'description': item['subtitle'] or f'{place_key} 오디오 가이드',
                    })
                else:
                    place_key = item['target']

                # 기존 항목이면 기존 파일명 재사용
                existing_entry = guides.get(place_key)
                if existing_entry and existing_entry.get('audioSrc'):
                    rel_src = existing_entry['audioSrc']
                else:
                    slug = make_audio_slug(place_key, item['subtitle'])
                    rel_src = f'audio/{next_idx:02d}_{slug}.mp3'
                    next_idx += 1

                plan.append((item, place_key, rel_src))

            if new_places_to_add:
                append_places_to_italy_data(italy_data_path, new_places_to_add)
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

            # 신규/업데이트 항목 검증 및 병합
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

            self.root.after(0, lambda: self.reload_repo_data())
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
