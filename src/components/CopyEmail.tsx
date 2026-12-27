'use client';
import {Check, Copy} from 'lucide-react';
import {useEffect, useState} from 'react';
import {profile} from '../data/profile';

export function CopyEmail() {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => setStatus(''), 2800);
    return () => clearTimeout(id);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Copied');
    } catch {
      setStatus('Select the address to copy it.');
    }
  }
  return (
    <>
      <button
        type="button"
        className="icon-btn enhanced"
        onClick={copy}
        aria-label="Copy email address"
        title="Copy email address">
        {status === 'Copied' ? <Check size={20} /> : <Copy size={20} />}
      </button>
      <span role="status">{status}</span>
    </>
  );
}
