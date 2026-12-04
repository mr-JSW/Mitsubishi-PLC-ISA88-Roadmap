(function (root) {
  'use strict';
  const LEVELS = { required: '필수', recommended: '권장', optional: '선택' };
  const STORAGE_PREFIX = 'isa88-roadmap:v1:';
  const data = root.ROADMAP_DATA;
  function searchableText(node) {
    return [node.title, node.description, node.stage, ...node.tasks, ...node.deliverables, ...node.done, ...node.resources.map(r => r.title)].join(' ').toLocaleLowerCase('ko');
  }
  function filterNodes(nodes, query, level, status, completed) {
    const words = String(query || '').trim().toLocaleLowerCase('ko').split(/\s+/).filter(Boolean);
    return nodes.filter(n => (level === 'all' || n.level === level) &&
      (status === 'all' || (status === 'complete') === completed.has(n.id)) &&
      words.every(word => searchableText(n).includes(word)));
  }
  function validateProgress(value, tracks) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('진행 파일의 최상위 값은 객체여야 합니다.');
    const allowed = new Set(['schemaVersion', 'track', 'completed', 'exportedAt']);
    if (Object.keys(value).some(k => !allowed.has(k))) throw new Error('지원하지 않는 필드가 포함되어 있습니다.');
    if (value.schemaVersion !== 1) throw new Error('지원하지 않는 진행 파일 버전입니다.');
    if (typeof value.track !== 'string' || !Object.prototype.hasOwnProperty.call(tracks, value.track)) throw new Error('알 수 없는 PLC 트랙입니다.');
    const validIds = new Set(tracks[value.track].nodes.map(n => n.id));
    if (!Array.isArray(value.completed) || value.completed.length > validIds.size) throw new Error('완료 목록 형식 또는 길이가 올바르지 않습니다.');
    if (value.completed.some(id => typeof id !== 'string' || !validIds.has(id))) throw new Error('현재 로드맵에 없는 주제가 포함되어 있습니다.');
    if (new Set(value.completed).size !== value.completed.length) throw new Error('완료 목록에 중복된 주제가 있습니다.');
    if (value.exportedAt !== undefined && (typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)))) throw new Error('내보낸 날짜 형식이 올바르지 않습니다.');
    return { schemaVersion: 1, track: value.track, completed: value.completed.slice(), ...(value.exportedAt ? { exportedAt: value.exportedAt } : {}) };
  }
  root.RoadmapCore = Object.freeze({ filterNodes, validateProgress, searchableText });
  if (typeof document === 'undefined') return;

  const el = id => document.getElementById(id);
  const state = { track: document.body.dataset.defaultTrack in data.tracks ? document.body.dataset.defaultTrack : 'ab', selected: null, completed: new Set(), storageReady: true };
  const ui = { map: el('roadmap'), detail: el('detail'), search: el('search'), priority: el('priority'), status: el('status'), message: el('result-message') };
  function message(text, error) { ui.message.textContent = text; ui.message.classList.toggle('error', Boolean(error)); }
  function payload(track, completed) { return { schemaVersion: 1, track, completed: [...completed], exportedAt: new Date().toISOString() }; }
  function load(track) {
    try {
      const raw = root.localStorage.getItem(STORAGE_PREFIX + track);
      if (!raw) return new Set();
      const value = validateProgress(JSON.parse(raw), data.tracks);
      if (value.track !== track) throw new Error('저장된 트랙이 일치하지 않습니다.');
      return new Set(value.completed);
    } catch (err) {
      state.storageReady = false;
      message('저장된 기록을 읽지 못했습니다. 기존 저장 내용은 덮어쓰지 않습니다. JSON으로 진행을 내보내거나 유효한 백업을 가져오세요. ' + err.message, true);
      return new Set();
    }
  }
  function save(completed, track) {
    if (!state.storageReady) return false;
    try { root.localStorage.setItem(STORAGE_PREFIX + (track || state.track), JSON.stringify(payload(track || state.track, completed))); return true; }
    catch (err) { state.storageReady = false; message('브라우저에 저장할 수 없습니다. 현재 화면의 진행은 유지됩니다. JSON으로 내보내세요.', true); return false; }
  }
  function element(tag, text, className) {
    const x = document.createElement(tag); if (text !== undefined && text !== null) x.textContent = text; if (className) x.className = className; return x;
  }
  function trackData() { return data.tracks[state.track]; }
  function progress() {
    const total = trackData().nodes.length;
    el('progress').max = total; el('progress').value = state.completed.size;
    el('progress-count').textContent = state.completed.size + ' / ' + total;
    el('progress').setAttribute('aria-valuetext', '전체 ' + total + '개 중 ' + state.completed.size + '개 완료');
  }
  function selectNode(id, moveFocus) {
    if (!trackData().nodes.some(n => n.id === id)) return;
    state.selected = id; renderMap(); renderDetail();
    if (moveFocus) { const title = ui.detail.querySelector('h2'); title.focus(); if (root.matchMedia('(max-width: 720px)').matches) ui.detail.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function renderMap() {
    const nodes = filterNodes(trackData().nodes, ui.search.value, ui.priority.value, ui.status.value, state.completed);
    ui.map.replaceChildren();
    if (!nodes.length) { ui.map.append(element('p', '조건에 맞는 주제가 없습니다. 검색어 또는 필터를 바꿔 주세요.', 'empty')); return; }
    const stages = [...new Set(nodes.map(n => n.stage))];
    for (const stage of stages) {
      const section = element('section', null, 'stage');
      const heading = element('div', null, 'stage-title');
      heading.append(element('span', stage.split(' ')[0], 'stage-number'), element('h2', stage.slice(3)));
      const grid = element('div', null, 'stage-nodes');
      for (const node of nodes.filter(n => n.stage === stage)) {
        const button = element('button', null, 'topic' + (state.completed.has(node.id) ? ' complete' : ''));
        button.type = 'button'; button.dataset.level = node.level; button.dataset.id = node.id;
        button.setAttribute('aria-pressed', String(node.id === state.selected));
        button.setAttribute('aria-controls', 'detail');
        const meta = element('span', null, 'topic-label');
        meta.append(element('span', LEVELS[node.level]), element('span', state.completed.has(node.id) ? '완료 ✓' : '학습 전'));
        button.append(meta, element('span', node.title, 'topic-title'), element('span', '상세 보기 →', 'topic-state'));
        button.addEventListener('click', () => selectNode(node.id, true)); grid.append(button);
      }
      section.append(heading, grid); ui.map.append(section);
    }
  }
  function listSection(title, items, ordered) {
    const heading = element('h3', title); const list = element(ordered ? 'ol' : 'ul');
    items.forEach(text => list.append(element('li', text))); ui.detail.append(heading, list);
  }
  function renderDetail() {
    const node = trackData().nodes.find(n => n.id === state.selected) || trackData().nodes[0]; state.selected = node.id;
    ui.detail.replaceChildren();
    const kicker = element('div', null, 'detail-kicker'); kicker.append(element('span', node.stage), element('span', LEVELS[node.level] + ' 주제'));
    const title = element('h2', node.title); title.tabIndex = -1;
    const description = element('p', node.description, 'detail-description');
    const label = element('label', null, 'complete-control'); const checkbox = element('input'); checkbox.type = 'checkbox'; checkbox.checked = state.completed.has(node.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) state.completed.add(node.id); else state.completed.delete(node.id);
      const stored = save(state.completed); renderMap(); progress();
      if (stored) message(node.title + (checkbox.checked ? ' 학습을 완료로 기록했습니다.' : ' 완료 표시를 해제했습니다.'));
    });
    label.append(checkbox, element('span', '완료 기준을 확인하고 학습 완료 표시'));
    ui.detail.append(kicker, title, description, label);
    listSection('학습 목표', node.goals, false);
    listSection('직접 해볼 작업', node.tasks, true);
    listSection('남길 산출물', node.deliverables, false);
    listSection('완료 기준', node.done, false);
    if (node.prerequisites.length) {
      ui.detail.append(element('h3', '먼저 확인할 주제'));
      const links = element('div', null, 'prerequisites');
      node.prerequisites.forEach(id => {
        const prior = trackData().nodes.find(n => n.id === id); const b = element('button', prior.title, 'prerequisite'); b.type = 'button';
        b.addEventListener('click', () => { ui.search.value = ''; ui.priority.value = 'all'; ui.status.value = 'all'; selectNode(id, true); }); links.append(b);
      }); ui.detail.append(links);
    }
    ui.detail.append(element('h3', '공식 참고 자료'));
    const resources = element('ul', null, 'resource-list');
    node.resources.forEach(resource => { const li = element('li'); const a = element('a', resource.title + ' ↗'); a.href = resource.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(a); resources.append(li); });
    ui.detail.append(resources);
    const guide = element('a', '트랙별 상세 가이드 읽기 →', 'guide-link'); guide.href = trackData().manual; ui.detail.append(guide);
  }
  function switchTrack(track) {
    if (!Object.prototype.hasOwnProperty.call(data.tracks, track)) return;
    state.track = track; state.storageReady = true; message(''); state.completed = load(track); state.selected = trackData().nodes[0].id;
    ui.search.value = ''; ui.priority.value = 'all'; ui.status.value = 'all';
    document.querySelectorAll('[data-track]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.track === track)));
    el('track-subtitle').textContent = trackData().subtitle; el('track-guide').href = trackData().manual; document.title = trackData().title;
    renderMap(); renderDetail(); progress();
  }
  document.querySelectorAll('[data-track]').forEach(button => button.addEventListener('click', () => switchTrack(button.dataset.track)));
  [ui.search, ui.priority, ui.status].forEach(input => input.addEventListener(input === ui.search ? 'input' : 'change', renderMap));
  el('export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(payload(state.track, state.completed), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = element('a'); a.href = url; a.download = 'isa88-' + state.track + '-progress.json';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    message('진행 파일을 내보냈습니다. 다운로드 위치를 확인해 주세요.');
  });
  el('import').addEventListener('click', () => el('import-file').click());
  el('import-file').addEventListener('change', async event => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    try {
      if (file.size > 100000) throw new Error('진행 파일은 100 KB 이하여야 합니다.');
      const candidate = validateProgress(JSON.parse(await file.text()), data.tracks);
      if (!root.confirm(data.tracks[candidate.track].title + '의 진행을 이 파일의 ' + candidate.completed.length + '개 완료 기록으로 바꿀까요?')) return;
      // Validate all input before touching either browser storage or the visible progress.
      root.localStorage.setItem(STORAGE_PREFIX + candidate.track, JSON.stringify(candidate));
      switchTrack(candidate.track); message('진행 기록을 가져왔습니다. 다른 트랙의 기록은 유지했습니다.');
    } catch (err) { message('가져오지 못했습니다. 기존 진행은 유지했습니다. ' + err.message, true); }
  });
  el('reset').addEventListener('click', () => {
    if (!root.confirm(trackData().title + '의 완료 기록만 초기화할까요? 다른 트랙의 기록은 유지됩니다.')) return;
    try { root.localStorage.removeItem(STORAGE_PREFIX + state.track); state.storageReady = true; state.completed.clear(); renderMap(); renderDetail(); progress(); message('현재 트랙의 완료 기록을 초기화했습니다.'); }
    catch (err) { message('기록을 지우지 못했습니다. 기존 진행은 유지했습니다.', true); }
  });
  switchTrack(state.track);
}(typeof window !== 'undefined' ? window : globalThis));
