function differenceInStops(value, reference) {
  return 2 * (Math.log2(value) - Math.log2(reference));
}

// Ratios always keep the input order. Never infer illumination from the EV
// sliders or tone-mapped portrait pixels.
export function incidentRatio(a,b){
  if(![a,b].every(n=>Number.isFinite(n)&&n>0))return null;
  const stops=differenceInStops(a,b);
  const factor=2**Math.abs(stops);
  if(!Number.isFinite(factor)||factor>1e6)return null;
  const format=n=>Number(n.toFixed(2));
  const ratio=stops<0?`1:${format(factor)}`:`${format(factor)}:1`;
  const aToB=stops<0?1/factor:factor;
  return {ratio,stops,combinedToB:`${format(1+aToB)}:1`,
    widths:stops<0?[100/factor,100]:[100,100/factor]};
}

function drawRatio(container,result,labels){
  container.replaceChildren();
  if(!result)return;
  for(const [index,width] of result.widths.entries()){
    const row=document.createElement('div');
    row.className='meter-row';
    const label=document.createElement('span');
    label.textContent=labels[index];
    const bar=document.createElement('span');
    const fill=document.createElement('i');
    fill.style.width=width+'%';
    bar.append(fill);
    row.append(label,bar);
    container.append(row);
  }
}

export function mountCheekCheck(guide){
  const details=document.createElement('details');
  details.className='meter-check';
  details.innerHTML=`<summary>Compare two cheek readings</summary>
    <form autocomplete="off">
      <p>Leave both flashes on. Use incident readings from two cheek positions, with the same ISO, shutter and dome direction. Enter decimal f-numbers. The example values are for practice.</p>
      <div class="meter-inputs">
        <label>Image left, f-number<input name="left" type="number" inputmode="decimal" min="0" step="any" value="8" required></label>
        <label>Image right, f-number<input name="right" type="number" inputmode="decimal" min="0" step="any" value="8" required></label>
      </div>
      <button class="quiet" type="submit">Compare illumination</button>
      <p class="meter-result" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="meter-bars" aria-hidden="true"></div>
    </form>`;
  guide.after(details);
  const form=details.querySelector('form');
  const status=form.querySelector('[role="status"]');
  const bars=form.querySelector('.meter-bars');
  form.addEventListener('input',()=>{status.textContent='';bars.replaceChildren();});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const {left,right}=form.elements;
    const result=incidentRatio(left.valueAsNumber,right.valueAsNumber);
    if(!result){
      status.textContent='Check both readings. Enter positive, comparable f-numbers.';
      bars.replaceChildren();
      return;
    }
    const gap=Math.abs(result.stops).toFixed(2);
    const detail=gap==='0.00'?'The readings match to 0.01 stop.':
      `Image ${result.stops>0?'left':'right'} receives ${gap} ${gap==='1.00'?'stop':'stops'} more light.`;
    status.textContent=`Image left to right · ${result.ratio}. ${detail} Inspect skin tone and the nose shadow separately.`;
    drawRatio(bars,result,['Image left','Image right']);
  });
}

// Measured f-numbers are comparable only at the same meter position,
// orientation and ISO, with negligible ambient exposure.
export function combinedMeterReading(a, b) {
  if (![a, b].every(value => Number.isFinite(value) && value > 0)) return null;
  const combined = Math.hypot(a, b);
  if (!Number.isFinite(combined)) return null;
  return { combined, gain: differenceInStops(combined, a), incident:incidentRatio(a,b) };
}

function displayNumber(number) {
  return number > 0 && number < 0.01 ? number.toPrecision(2) : number.toFixed(2);
}

export function meterCheckFeedback(reading, prediction = null, measured = null) {
  const stops = reading.gain.toFixed(2);
  const unit = stops === '1.00' ? 'stop' : 'stops';
  let feedback = `Expected combined reading is f/${displayNumber(reading.combined)}. That is +${stops} ${unit} over A alone at the meter.`;
  if(reading.incident){
    feedback+=` At this mark, A alone to B alone is ${reading.incident.ratio}. Both together to B alone is ${reading.incident.combinedToB}. Measuring the two cheeks takes a separate pair of readings.`;
  }
  if (prediction !== null) {
    const difference = differenceInStops(prediction, reading.combined);
    const error = Math.abs(difference).toFixed(2);
    feedback += error === '0.00'
      ? ' Your prediction agrees to 0.01 stop.'
      : ` Your prediction is ${error} ${error === '1.00' ? 'stop' : 'stops'} ${difference > 0 ? 'higher' : 'lower'} than expected.`;
  }
  if (measured !== null) {
    const difference = differenceInStops(measured, reading.combined);
    const magnitude = Math.abs(difference).toFixed(2);
    feedback += ` You measured f/${measured} with both flashes.`;
    if (magnitude === '0.00') {
      feedback += ' The difference from expected rounds to 0.00 stops.';
    } else {
      const signed = (difference > 0 ? '+' : '−') + magnitude;
      feedback += ` The reading is ${difference > 0 ? 'higher' : 'lower'} than expected (${signed} ${magnitude === '1.00' ? 'stop' : 'stops'}).`;
    }
    feedback += ' Compare the difference with the increment your meter displays. If rounding cannot explain it, repeat the solo and joint readings at the same mark.';
  }
  return feedback;
}

export function mountFlashMeterCheck(guide) {
  const details = document.createElement('details');
  details.className = 'meter-check';
  details.innerHTML = `
    <summary>Check your meter readings</summary>
    <form autocomplete="off">
      <p>Use solo flash readings taken at the same mark, dome orientation and ISO, with negligible ambient light. Enter decimal f-numbers. If your meter shows f/8 plus 0.3 stop, enter about 8.9.</p>
      <p>You can enter your prediction before firing both flashes. Then enter the joint reading shown on your meter.</p>
      <div class="meter-inputs">
        <label>A alone, f-number<input name="a" type="number" inputmode="decimal" step="any" min="0" value="8" required></label>
        <label>B alone, f-number<input name="b" type="number" inputmode="decimal" step="any" min="0" value="4" required></label>
        <label>Your predicted f-number (optional)<input name="prediction" type="number" inputmode="decimal" step="any" min="0"></label>
        <label>Both flashes measured, f-number (optional)<input name="measured" type="number" inputmode="decimal" step="any" min="0"></label>
      </div>
      <button type="submit" class="quiet">Reveal expected reading</button>
      <p class="meter-result" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="meter-bars" aria-hidden="true"></div>
    </form>`;
  guide.after(details);
  const form = details.querySelector('form');
  const { a, b, prediction, measured } = form.elements;
  const bars=form.querySelector('.meter-bars');
  const result = form.querySelector('[role="status"]');
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    result.textContent = '';
    bars.replaceChildren();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const input of [a, b, prediction, measured]) {
      if (!input.required && input.value === '') continue;
      if (!(input.valueAsNumber > 0)) {
        input.setCustomValidity('Enter an f-number greater than zero.');
        input.reportValidity();
        return;
      }
    }
    const reading = combinedMeterReading(a.valueAsNumber, b.valueAsNumber);
    if (!reading) {
      result.textContent = 'These readings exceed the numerical range. Check the f-numbers and try again.';
      return;
    }
    drawRatio(bars,reading.incident,['A alone','B alone']);
    result.textContent = meterCheckFeedback(reading,
      prediction.value === '' ? null : prediction.valueAsNumber,
      measured.value === '' ? null : measured.valueAsNumber);
  });
}
