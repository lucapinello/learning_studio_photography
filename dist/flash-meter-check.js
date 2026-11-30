function differenceInStops(value, reference) {
  return 2 * (Math.log2(value) - Math.log2(reference));
}

// Measured f-numbers are comparable only at the same meter position,
// orientation and ISO, with negligible ambient exposure.
export function combinedMeterReading(a, b) {
  if (![a, b].every(value => Number.isFinite(value) && value > 0)) return null;
  const combined = Math.hypot(a, b);
  if (!Number.isFinite(combined)) return null;
  return { combined, gain: differenceInStops(combined, a) };
}

function displayNumber(number) {
  return number > 0 && number < 0.01 ? number.toPrecision(2) : number.toFixed(2);
}

export function meterCheckFeedback(reading, prediction = null, measured = null) {
  const stops = reading.gain.toFixed(2);
  const unit = stops === '1.00' ? 'stop' : 'stops';
  let feedback = `Expected combined reading is f/${displayNumber(reading.combined)}. That is +${stops} ${unit} over A alone at the meter.`;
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
    </form>`;
  guide.after(details);
  const form = details.querySelector('form');
  const { a, b, prediction, measured } = form.elements;
  const result = form.querySelector('[role="status"]');
  form.addEventListener('input', event => {
    event.target.setCustomValidity('');
    result.textContent = '';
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
    result.textContent = meterCheckFeedback(reading,
      prediction.value === '' ? null : prediction.valueAsNumber,
      measured.value === '' ? null : measured.valueAsNumber);
  });
}
