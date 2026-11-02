'use client';

import { useState } from 'react';
import publicCopy from '@/content/public-pages.json';
import styles from './email-contact.module.css';

const copy = publicCopy.collaboration;

export default function EmailContact() {
  const [status, setStatus] = useState('');

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(copy.email);
      setStatus('Email address copied.');
    } catch {
      setStatus('Copy unavailable. Select the email address above.');
    }
  }

  return (
    <div className={styles.panel}>
      <p className="eyebrow">DIRECT EMAIL</p>
      <p className={styles.address}>{copy.email}</p>
      <div className={styles.actions}>
        <a className={`button buttonOrange ${styles.emailButton}`} href={`mailto:${copy.email}?subject=${encodeURIComponent(copy.generalSubject)}`}>
          Email João <span className="linkArrow" aria-hidden="true">↗</span>
        </a>
        <button className={styles.copyButton} type="button" onClick={copyEmail}>Copy email address</button>
      </div>
      <p className={styles.note}>Opens your email app. You choose what to send.</p>
      <p className={styles.status} role="status" aria-live="polite">{status}</p>
      <a className={styles.privacy} href="/privacy/">Privacy notice <span className="linkArrow" aria-hidden="true">↗</span></a>
    </div>
  );
}
