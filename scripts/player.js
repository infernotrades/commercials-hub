const $ = selector => document.querySelector(selector);
const films = JSON.parse($('#films').textContent);
const install = $('#install');
const standalone = matchMedia('(display-mode: standalone)');
let promptEvent;

window.addEventListener('beforeinstallprompt', event => {
  if (standalone.matches || navigator.standalone) return;
  event.preventDefault();
  promptEvent = event;
  install.hidden = false;
});
window.addEventListener('appinstalled', () => {
  promptEvent = null;
  install.hidden = true;
});
install.onclick = () => {
  install.hidden = true;
  promptEvent?.prompt();
  promptEvent = null;
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

if (films.length) {
  const video = $('video');
  const play = $('#play');
  const failure = $('#failure');
  const share = $('#share span');
  const formats = document.querySelectorAll('[data-format]');
  const entries = document.querySelectorAll('[data-film]');
  const portrait = matchMedia('(orientation: portrait)');
  const defaultFormat = () => portrait.matches ? 'vertical' : 'wide';
  const linked = () => films.find(f => '#' + f.id === location.hash) || films[0];
  let film = linked();
  let format = defaultFormat();
  let manualFormat = false;
  let feedback;
  let revision = 0;

  function failed() {
    video.controls = false;
    play.hidden = true;
    failure.hidden = false;
  }

  function start() {
    if (!navigator.onLine) return failed();
    const current = revision;
    play.hidden = true;
    video.controls = true;
    video.play().catch(error => {
      if (revision !== current || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        video.controls = false;
        play.hidden = false;
      } else failed();
    });
  }

  function load(position = 0, resume = false) {
    revision++;
    const file = film[format];
    failure.hidden = true;
    video.pause();
    video.controls = position > 0;
    play.hidden = video.controls;
    video.poster = file.poster;
    video.preload = position ? 'auto' : 'none';
    if (navigator.onLine) video.src = file.src;
    else {
      video.removeAttribute('src');
      video.load();
    }
    video.setAttribute('aria-label', film.title + ', ' + format);
    play.setAttribute('aria-label', 'Play ' + film.title);
    $('.frame').dataset.ratio = format;
    $('#title').textContent = film.title;
    $('#download').href = file.src;
    $('#meta').textContent = file.meta;
    $('#specs').textContent = film.specs;
    for (const [id, source] of [['#slowVertical', film.vertical], ['#slowWide', film.wide]]) {
      $(id).hidden = !source.slow;
      if (source.slow) $(id).href = source.slow;
    }
    for (const entry of entries) entry.setAttribute('aria-current', entry.dataset.film === film.id);
    for (const button of formats) button.setAttribute('aria-pressed', button.dataset.format === format);
    // A pending seek is applied as soon as the new source has metadata.
    if (position && navigator.onLine) video.currentTime = position;
    if (resume) start();
  }

  function changeFormat(next) {
    if (next === format) return;
    format = next;
    load(video.ended ? 0 : video.currentTime, !video.paused && !video.ended);
  }

  function select(next) {
    if (film !== next) {
      film = next;
      $('details').open = false;
      $('#link').hidden = true;
      share.textContent = 'Share';
      load();
    }
    if ($('.stage').getBoundingClientRect().top < 0) {
      window.scrollTo({ top: 0 });
      (play.hidden ? video : play).focus({ preventScroll: true });
    }
  }

  for (const entry of entries) entry.onclick = () => {
    const next = films.find(f => f.id === entry.dataset.film);
    if (next !== film) history.pushState(null, '', '#' + next.id);
    select(next);
  };
  window.addEventListener('hashchange', () => select(linked()));
  for (const button of formats) button.onclick = () => {
    manualFormat = true;
    changeFormat(button.dataset.format);
  };
  portrait.addEventListener('change', () => {
    if (!manualFormat) changeFormat(defaultFormat());
  });

  window.addEventListener('online', () => {
    if (!video.hasAttribute('src')) load();
  });
  video.onerror = failed;
  play.onclick = () => {
    start();
    video.focus({ preventScroll: true });
  };
  $('#retry').onclick = () => load(0, true);
  $('#share').onclick = async () => {
    const target = film;
    try {
      await navigator.clipboard.writeText(target.link);
      if (target !== film) return;
      $('#link').hidden = true;
      share.textContent = 'Copied';
      clearTimeout(feedback);
      feedback = setTimeout(() => { share.textContent = 'Share'; }, 1600);
    } catch {
      if (target !== film) return;
      const field = $('#link');
      field.hidden = false;
      field.value = target.link;
      field.focus();
      field.select();
    }
  };
  load();
}
