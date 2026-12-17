const { test } = require('node:test');
const assert = require('node:assert/strict');
const R = require('./core.js');
test('a biblioteca lista cada vídeo uma vez e preserva a referência usada pelos favoritos', () => {
  const { readFileSync } = require('node:fs');
  const { join } = require('node:path');
  const { runInNewContext } = require('node:vm');
  const src = readFileSync(join(__dirname, 'content.js'), 'utf8');
  const { videos, collections } = runInNewContext(src + '\n({ videos, collections })');
  const entries = collections.flatMap((group) => group.items);
  assert.equal(entries.length, videos.length);
  assert.equal(new Set(entries.map(v => v.id)).size, videos.length);
  for (const video of entries) {
    assert.ok(video.title.trim());
    assert.equal(video, videos[video.i]);
  }
});

const sample = (s, dm, ranked, error = null, hand = 'Confortável') => {
  Object.assign(s.draft, { dm, ranked, hand, error });
  R.finish(s);
  return s;
};
test('o primeiro treino está pronto', () => {
  const s = R.initial();
  assert.equal(s.profile.sens * s.profile.dpi, 280);
  assert.equal(s.profile.agent, 'Sage');
  assert.equal(s.focus, 0);
});
test('dois ciclos elegíveis avançam um nível, sem pular etapas', () => {
  const s = R.initial();
  sample(s, 4, 2);
  assert.equal(s.levels[0], 0);
  sample(s, 4, 2);
  assert.equal(s.levels[0], 1);
  sample(s, 5, 3);
  assert.equal(s.levels[0], 1);
  sample(s, 5, 3);
  assert.equal(s.levels[0], 2);
  sample(s, 4, 2);
  sample(s, 4, 2);
  assert.equal(s.focus, 1);
  assert.equal(s.levels[1], 0);
});
test('uma diferença entre mata-mata e ranked mantém o alvo e muda a transferência', () => {
  const s = R.initial();
  sample(s, 5, 1, 2);
  assert.equal(s.mode, 'bridge');
  assert.equal(s.focus, 0);
  assert.equal(s.levels[0], 0);
});
test('uma pausa ou amostra incompleta impede a progressão', () => {
  for (const [dm, rank, hand] of [
    [5, null, 'Confortável'],
    [null, 3, 'Confortável'],
    [5, 3, 'Dor'],
    [4, 3, 'Tensa'],
  ]) {
    const s = R.initial();
    sample(s, 5, 3);
    sample(s, dm, rank, null, hand);
    assert.equal(s.levels[0], 0);
    sample(s, 4, 3);
    assert.equal(s.levels[0], 0);
  }
});
test('dor tem precedência sobre desempenho', () => {
  const s = R.initial();
  sample(s, 5, 3);
  sample(s, 5, 3, 2, 'Dor');
  assert.equal(s.mode, 'rest');
  assert.equal(s.focus, 0);
});
test('o histórico guarda o foco original e uma correção por vez', () => {
  const s = R.initial();
  sample(s, 2, 1, 2);
  assert.equal(s.focus, 3);
  assert.equal(s.history[0].f, 0);
  assert.equal(s.draft.ranked, null);
  assert.equal(s.draft.dm, null);
});
test('um erro na mesma tarefa pode reduzir a dificuldade sem ficar negativa', () => {
  const s = R.initial();
  s.levels[0] = 1;
  sample(s, 1, 0, 0);
  assert.equal(s.levels[0], 0);
  sample(s, 1, 0, 0);
  assert.equal(s.levels[0], 0);
});
