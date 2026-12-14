// Authenticated releases are evaluated by the school API on every visit.
window.XARelease = {
  async mount(lesson) {
    const box = document.getElementById('key-release'), sync = window.XPSync;
    if (!box || !sync?.token || !sync.transport) return;
    const id = lesson.id, api = sync.transport;
    try {
      const result = await api.get('/api/lesson-key?lessonId=' + encodeURIComponent(id));
      if (!box.isConnected) return;
      if (result.answers) {
        document.getElementById('iws-key')?.setAttribute('hidden','');
        const list = document.createElement('ol');
        for (const answer of result.answers) {
          const row = document.createElement('li');
          row.textContent = String(answer);
          list.append(row);
        }
        box.append(list);
      } else if (result.learners) {
        const select = document.createElement('select'), button = document.createElement('button');
        select.setAttribute('aria-label','Student');
        select.add(new Option('Choose a student',''));
        for (const u of result.learners) select.add(new Option(u.name,u.id));
        button.type = 'button';
        button.className = 'btn pri';
        button.textContent = 'Release answer key';
        const status = document.createElement('p');
        status.setAttribute('role','status');
        button.onclick = async () => {
          if (!select.value) { status.textContent = 'Choose a student first.'; return; }
          button.disabled = true;
          try {
            await api.post('/api/lesson-key',{lessonId:id,studentId:select.value});
            status.textContent = 'Released for this submitted worksheet.';
          } catch (err) { status.textContent = err.message; }
          finally { button.disabled = false; }
        };
        box.append(select,button,status);
      }
    } catch { box.textContent = 'Reconnect to the school server to check answer key access.'; }
  }
};
