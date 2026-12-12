import {createKeptFrames, keptFrameSummary} from './kept-frames.js?v=0.9.3';
import {comparisonDialog, mountFrameViewer} from './lesson-library.js?v=1.0.4';

const store = createKeptFrames();
let message = '';
const pending = () => store.frames.some((_, index) => store.isPending(index));
const nextSlot = () => store.frames.findIndex(frame => !frame);

export function keptFramePanel(escape) {
  const rows = [0, 1].map(slot => `<li class="kept-frame-row" data-slot="${slot}" hidden>
    <div><strong>Frame ${slot + 1}</strong> <span id="kept-frame-label-${slot + 1}" data-frame-label></span></div>
    <button type="button" class="quiet" data-action="replace-frame" data-slot="${slot}" aria-describedby="kept-frame-label-${slot + 1}" hidden>Replace frame ${slot + 1}</button>
  </li>`).join('');
  return `<section id="kept-frames" aria-label="My kept frames">
    <p class="small kept-frame-status" role="status" aria-atomic="true"></p>
    <div data-kept-summary hidden><ul class="kept-frame-list">${rows}</ul>
      <p class="small" data-frame-match-note hidden></p>
      <div class="kept-frame-actions">
        <button type="button" class="quiet" data-compare-open aria-haspopup="dialog" hidden>Compare my frames</button>
        <button type="button" class="quiet" data-action="clear-frames">Clear frames</button>
        <span class="small kept-frame-lifetime">Reloading this tab clears its frames.</span>
      </div>
    </div>
    ${comparisonDialog('Compare my frames', 'my-frames-title', escape)}
  </section>`;
}

function displaySummary(){
  const {labels,note}=keptFrameSummary(store.frames,{differenceFirst:true});
  return {labels:labels.map((label,i)=>store.frames[i]?.draft?'Draft · '+label:label),note};
}

function refresh() {
  const panel = document.querySelector('#kept-frames');
  if (!panel) return;
  const keep = panel.parentElement.querySelector('[data-action="keep-frame"]');
  const summary = panel.querySelector('[data-kept-summary]');
  const compare = panel.querySelector('[data-compare-open]');
  const full = nextSlot() === -1, busy = pending();
  const clear = panel.querySelector('[data-action="clear-frames"]');
  const count = store.frames.filter(Boolean).length;
  const focused = document.activeElement;
  const quick=panel.parentElement.querySelector('[data-action="live-frames"]');
  if(quick){
    quick.textContent=busy?'Keeping…':full?'Compare frames':count?'Keep second':'Keep frame';
    if(!busy&&!full&&panel.parentElement.querySelector('#portrait')?.dataset.renderDraft==='true'){
      quick.dataset.readyLabel=quick.textContent;
      quick.textContent='Keep when ready';
    }
    quick.setAttribute('aria-disabled',String(busy));
    if(full) quick.setAttribute('aria-haspopup','dialog');
    else quick.removeAttribute('aria-haspopup');
    if(!busy && message.startsWith('The portrait is updating')) quick.textContent='Updating · retry';
  }
  keep.hidden = full;
  keep.setAttribute('aria-disabled', String(busy));
  summary.hidden = !count && !busy;
  compare.hidden = !full;
  compare.setAttribute('aria-disabled', String(busy));
  const {labels,note}=displaySummary();
  const manage=panel.parentElement.querySelector('[data-action="manage-frames"]');
  if(manage)manage.hidden=!count;
  const lessons=[...new Set(store.frames.map(f=>f?.lessonTitle).filter(Boolean))];
  if(quick&&full)quick.title=lessons.join(' / ');
  else if(quick)quick.removeAttribute('title');
  const matchNote = panel.querySelector('[data-frame-match-note]');
  matchNote.textContent = note;
  matchNote.hidden = !note;
  for (const row of panel.querySelectorAll('.kept-frame-row')) {
    const slot = Number(row.dataset.slot), frame = store.frames[slot];
    row.hidden = !frame;
    row.querySelector('[data-frame-label]').textContent = [labels[slot],frame?.lessonTitle].filter(Boolean).join(' · ');
    const replace = row.querySelector('button');
    replace.hidden = !frame;
    replace.setAttribute('aria-disabled', String(busy));
  }
  const notice = panel.querySelector('.kept-frame-status');
  if (notice.textContent !== message) notice.textContent = message;
  if (full && focused === keep) compare.focus();
  if (!count && focused === clear) keep.focus();
}

export function mountKeptFrames(pane, capture, metadata) {
  const panel = pane.querySelector('#kept-frames');
  const current=metadata().lessonTitle;
  if(nextSlot()===-1&&!pending()&&current&&store.frames.some(frame=>frame.lessonTitle!==current)){
    message='Both slots are full. Use Replace frame 1 for the first view and Replace frame 2 for the second, or clear the old pair to use Keep frame.';
  }
  const openViewer = mountFrameViewer(panel, () => {
    if(pending())return [];
    const {labels}=displaySummary();
    return store.frames.map((frame,i)=>frame&&({
      src:frame.previewUrl, label:labels[i], detail:frame.detail, alt:'Kept portrait. '+labels[i]
    })).filter(Boolean);
  });
  pane.addEventListener('click', async event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    let action = button.dataset.action;
    if(action==='manage-frames'){
      const first=panel.querySelector('[data-action="replace-frame"]');
      if(first&&!first.hidden)first.focus();
      panel.scrollIntoView({block:'center'});
      return;
    }
    if (action === 'live-frames') {
      if (nextSlot() === -1) return openViewer(button);
      action = 'keep-frame';
    }
    if (action === 'clear-frames') {
      store.clear(0);
      store.clear(1);
      message = 'Kept frames cleared.';
      refresh();
      return;
    }
    if ((action !== 'keep-frame' && action !== 'replace-frame') || pending()) return;
    const replacing = action === 'replace-frame';
    const slot = replacing ? Number(button.dataset.slot) : nextSlot();
    if (slot < 0 || (replacing && !store.frames[slot])) return;
    const info=metadata();
    const waitForDetail=info.draft && !replacing;
    const task = store.keep(slot, () => capture({waitForDetail}), waitForDetail?{...info,draft:false}:info);
    message = waitForDetail?'Waiting for the finished portrait. Changing the setup cancels this frame.':`Keeping frame ${slot + 1}…`;
    refresh();
    const result = await task;
    if (result === 'cancelled') return;
    if (result === 'saved') {
      message = replacing ? `Frame ${slot + 1} replaced.`
        : slot === 0 ? 'Frame 1 kept. Keep a second frame to compare.' : 'Both frames are ready to compare.';
      if(info.draft&&!waitForDetail)message='Frame '+(slot+1)+' kept as a draft. For a sharper image, wait for refining to finish and replace it.';
    } else if (result === 'unavailable') {
      message = waitForDetail?'Frame cancelled. Keep the new portrait when ready.':'The portrait is updating. Try again when the image is ready.';
    }
    refresh();
  });
  refresh();
}
