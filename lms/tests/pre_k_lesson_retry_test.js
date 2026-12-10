(async function () {
  const report = document.querySelector('#report'), frame = document.querySelector('#app');
  const subjects = ['math', 'elar', 'science'], keys = subjects.map(s => 'xa.lesson.pre-k-' + s + '-lesson-1');
  keys[0] += '.video-workflow.retry-test';
  const previous = keys.map(k => localStorage.getItem(k));
  const malformed = localStorage.getItem('xa.lesson.[object Object]');
  function assert(value, message) { if (!value) throw Error(message); }
  function tick() { return new Promise(resolve => setTimeout(resolve, 40)); }
  async function open(subject) {
    await new Promise((resolve, reject) => { frame.onload = resolve; frame.onerror = reject; frame.src = '../academic-hub/pre-k/' + subject + '/lesson-1?dev=1'; });
    const w = frame.contentWindow; w.App.me = () => ({ id: 'retry-test', role: 'teacher' }); w.DB.recordAttempt = () => null;
    w.Player.open = () => { throw Error('old player opened'); }; w.App.render(); await tick(); return w;
  }
  function click(doc, selector) { const el = doc.querySelector(selector); assert(el, 'Missing ' + selector); el.click(); }
  function answer(w, q, correct) {
    const d = w.document, type = q.type || q.questionType || 'mc', check = d.querySelector('.fpi-check');
    assert(check.disabled && d.querySelector('.fpi-next').disabled, 'Question gating');
    if (type === 'mc') click(d, '.fpi-opts [data-k="' + (correct ? q.answer : (q.answer + 1) % q.options.length) + '"]');
    else if (type === 'tf') click(d, '.fpi-opts [data-k="' + String(correct ? !!q.answer : !q.answer) + '"]');
    else if (type === 'input') { const el = d.querySelector('.fpi-ans'); el.value = String(q.answer).split('|')[0]; el.dispatchEvent(new w.Event('input')); }
    else if (type === 'order') {
      let chips = [...d.querySelectorAll('.fpi-orow .fpi-chip')]; chips[0].click(); chips[1].click();
      for (let i = 0; i < chips.length; i++) { chips = [...d.querySelectorAll('.fpi-orow .fpi-chip')]; let j = chips.findIndex(c => +c.dataset.i === i); if (j !== i) { chips[i].click(); chips[j].click(); } }
    } else if (type === 'match') {
      for (let i = 0; i < q.pairs.length; i++) { click(d, '.fpi-mpool .fpi-chip[data-i="' + i + '"]'); click(d, '.fpi-mslot[data-i="' + i + '"]'); }
    } else throw Error('Unsupported test question ' + type);
    assert(!check.disabled, 'Check did not enable'); check.click();
    assert(d.querySelector('.fpi-qcard').classList.contains(correct ? 'fpi-good' : 'fpi-bad'), 'Unexpected scoring');
    click(d, '.fpi-next');
  }
  try {
    keys.forEach(k => localStorage.setItem(k, JSON.stringify({lessonCompleted:true,quizBestScore:95})));
    for (let n = 0; n < subjects.length; n++) {
      const subject = subjects[n], key = keys[n]; let w = await open(subject), d = w.document;
      const qs = w.XACurriculum.lessons().find(l => l.id === 'pre-k-' + subject + '-lesson-1').quiz.questions;
      if (subject === 'math') {
        const video = d.querySelector('#lesson-video');
        assert(video && !d.querySelector('#start-quiz'), 'Math quiz opens before the video');
        let start = 8;
        Object.defineProperties(video, {
          duration: {value: 12},
          played: {get: () => ({length: 1, start: () => start, end: () => 12})}
        });
        video.dispatchEvent(new w.Event('ended'));
        assert(!d.querySelector('#start-quiz'), 'Skipping to the end unlocked the quiz');
        start = 0;
        video.dispatchEvent(new w.Event('ended'));
        await tick();
        assert(d.querySelector('#start-quiz') && !d.querySelector('#open-points') && !d.querySelector('#iws-root'),
          'Finishing the video should unlock only the quiz');
      }
      click(d, '#start-quiz'); qs.forEach((q, i) => answer(w, q, i !== 0 && i !== 2));
      let before = JSON.parse(localStorage.getItem(key));
      const ids = [0, 2].map(i => String(qs[i].id == null ? i : qs[i].id));
      assert(JSON.stringify(before.quizIncorrectQuestionIds) === JSON.stringify(ids), subject + ' incorrect IDs');
      assert(before.quizResponses.length === qs.length, subject + ' responses missing');
      assert(before.quizBestScore === 95 && before.lessonCompleted === true, subject + ' best score or completion lost');
      click(d, '#fpi-done'); await tick(); assert(d.querySelector('#retry').textContent === 'Retry incorrect questions', subject + ' retry label');
      click(d, '#retry'); assert(d.querySelector('.fpi-lvhead span').textContent === 'Q 1/2', subject + ' queue length');
      assert(d.querySelector('.fpi-prompt').textContent === qs[0].prompt, subject + ' first retry'); answer(w, qs[0], true);
      assert(d.querySelector('.fpi-prompt').textContent === qs[2].prompt, subject + ' retry order'); answer(w, qs[2], true);
      let after = JSON.parse(localStorage.getItem(key));
      assert(after.quizScore === 100 && after.quizBestScore === 100 && after.quizAttempts === 2 && after.lessonCompleted === true, subject + ' revised score');
      assert(!('quizIncorrectQuestionIds' in after), subject + ' stale incorrect IDs');
      assert(after.quizResponses.every((r, i) => i === 0 || i === 2 || JSON.stringify(r) === JSON.stringify(before.quizResponses[i])), subject + ' correct responses changed');
      click(d, '#fpi-done'); await tick(); assert(d.querySelector('#retry').textContent === 'Restart Quiz', subject + ' completed label');
      w = await open(subject); d = w.document; assert(d.querySelector('#retry').textContent === 'Restart Quiz', subject + ' refresh');
      assert(JSON.parse(localStorage.getItem(key)).quizScore === 100, subject + ' score refresh');
      for (let j = 0; j < n; j++) assert(JSON.parse(localStorage.getItem(keys[j])).quizScore === 100, 'subject progress overwritten');
    }
    let w = await open('elar'), key = keys[1], saved = JSON.parse(localStorage.getItem(key));
    saved.quizIncorrectQuestionIds = ['not-a-question']; localStorage.setItem(key, JSON.stringify(saved)); w.App.render(); await tick();
    assert(w.document.querySelector('#retry').textContent === 'Restart Quiz', 'corrupt retry offered');
    click(w.document, '#retry'); assert(w.document.querySelector('.fpi-lvhead span').textContent === 'Q 1/4', 'corrupt retry did not restart');
    delete saved.quizResponses; localStorage.setItem(key, JSON.stringify(saved)); w = await open('elar');
    assert(w.document.querySelector('#retry').textContent === 'Restart Quiz', 'missing responses offered retry');
    assert(localStorage.getItem('xa.lesson.[object Object]') === malformed, 'malformed progress key changed');
    report.textContent = 'PASS lesson retry integration: Math, ELAR, Science, corrupt state and storage isolation'; report.dataset.status = 'pass';
  } catch (e) { report.textContent = 'FAIL ' + e.stack; report.dataset.status = 'fail'; }
  finally { keys.forEach((k, i) => { if (previous[i] === null) localStorage.removeItem(k); else localStorage.setItem(k, previous[i]); }); }
}());
