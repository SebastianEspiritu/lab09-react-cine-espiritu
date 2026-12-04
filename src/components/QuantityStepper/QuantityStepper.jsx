// − [n] + control for a quantity between 1 and `max`.
function QuantityStepper({ value, max = 99, onChange, label = 'Quantity', disabled = false }) {
  const limit = Math.max(1, max)

  function handleInput(event) {
    const next = Number.parseInt(event.target.value, 10)
    if (Number.isFinite(next)) onChange(Math.max(1, Math.min(next, limit)))
  }

  return (
    <div className="quantity-stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="One less">−</button>
      <input type="number" min="1" max={limit} value={value} onChange={handleInput} disabled={disabled} aria-label={label} />
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= limit} aria-label="One more">+</button>
    </div>
  )
}

export default QuantityStepper
