import { ArrowLeft } from 'lucide-react'

export function PinPad({ pin, setPin }: { pin: string; setPin: (value: string) => void }) {
  const addDigit = (digit: string) => {
    if (pin.length < 4) setPin(pin + digit)
  }
  const removeDigit = () => setPin(pin.slice(0, -1))
  return (
    <div className="pin-pad">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'].map((item) =>
        item === '' ? (
          <span key="empty" />
        ) : item === 'back' ? (
          <button key={item} className="pad-key pad-back" onClick={removeDigit}>
            <ArrowLeft size={17} />
          </button>
        ) : (
          <button key={item} className="pad-key" onClick={() => addDigit(item)}>
            {item}
          </button>
        ),
      )}
    </div>
  )
}
