'use client';

import { Arrow } from '@/components/Arrow';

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
      <a className={`button buttonOrange ${styles.emailButton}`} href={`mailto:${copy.email}?subject=${encodeURIComponent(copy.generalSubject)}`}>Email João <Arrow /></a>
      <a className={styles.address} href={`mailto:${copy.email}`}>{copy.email}</a>
      <button className={styles.copy} type="button" onClick={copyEmail}>Copy address</button>
      <p className={styles.status} role="status" aria-live="polite">{status}</p>
      <a className={styles.profile} href={copy.linkedinUrl}>LinkedIn <Arrow /></a>
    </div>
  );
}
