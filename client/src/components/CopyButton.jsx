import { useState } from 'react';

export default function CopyButton({ text, label = 'Copy' }) {
  const [state, setState] = useState('idle'); // idle | copied | failed

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed'); // clipboard can be blocked (e.g. non-HTTPS pages)
    }
    setTimeout(() => setState('idle'), 2000);
  };

  return (
    <button type="button" onClick={handleCopy}>
      {state === 'copied' ? 'Copied!' : state === 'failed' ? 'Copy failed' : label}
    </button>
  );
}