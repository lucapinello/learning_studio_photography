// Measured f-numbers are comparable only at the same meter position,
// orientation and ISO, with negligible ambient exposure.
export function combinedMeterReading(a, b) {
  if (![a, b].every(value => Number.isFinite(value) && value > 0)) return null;
  const combined = Math.hypot(a, b);
  if (!Number.isFinite(combined)) return null;
  return { combined, gain: 2 * (Math.log2(combined) - Math.log2(a)) };
}

function displayNumber(number) {
  return number > 0 && number < 0.01 ? number.toPrecision(2) : number.toFixed(2);
}

export function mountFlashMeterCheck(guide) {
  const details = document.createElement('details');
  details.className = 'meter-check';
  details.innerHTML = `
    <summary>Check your meter readings</summary>
    <form autocomplete="off">
      <p>Use solo flash readings taken at the same mark, dome orientation and ISO, with negligible ambient light. Enter decimal f-numbers. If your meter shows f/8 plus 0.3 stop, enter about 8.9.</p>
      <div class="meter-inputs">
        <label>A alone, f-number<input name="a" type="number" inputmode="decimal" step="any" min="0" value="8" required></label>
        <label>B alone, f-number<input name="b" type="number" inputmode="decimal" step="any" min="0" value="4" required></label>
        <label>Your predicted f-number (optional)<input name="prediction" type="number" inputmode="decimal" step="any" min="0"></label>
      </div>
      <button type="submit" class="quiet">Reveal expected reading</button>
      <p class="meter-result" role="status" aria-live="polite" aria-atomic="true"></p>
    </form>`;
  guide.after(details);
  const form = details.querySelector('form');
  const { a, b, prediction } = form.elements;
  const result = form.querySelector('[role="status"]');
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    result.textContent = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const input of [a, b, prediction]) {
      if (input === prediction && input.value === '') continue;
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
    const stops = reading.gain.toFixed(2);
    const unit = stops === '1.00' ? 'stop' : 'stops';
    let feedback = `Expected combined reading is f/${displayNumber(reading.combined)}. That is +${stops} ${unit} over A alone at the meter.`;
    if (prediction.value !== '') {
      const difference = 2 * (Math.log2(prediction.valueAsNumber) - Math.log2(reading.combined));
      const error = Math.abs(difference).toFixed(2);
      feedback += error === '0.00'
        ? ' Your prediction agrees to 0.01 stop.'
        : ` Your prediction is ${error} ${error === '1.00' ? 'stop' : 'stops'} ${difference > 0 ? 'higher' : 'lower'} than expected.`;
    }
    result.textContent = feedback;
  });
}
