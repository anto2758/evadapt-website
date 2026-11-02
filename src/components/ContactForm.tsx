'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { validateContact, type ContactErrors, type ContactValues } from './contact-validation';
import styles from './contact-form.module.css';

export default function ContactForm() {
  const [values, setValues] = useState<ContactValues>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => setReady(true), []);

  function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    const firstInvalid = (['name', 'email', 'message'] as const).find((field) => nextErrors[field]);
    if (firstInvalid) {
      form.current?.querySelector<HTMLElement>(`#contact-${firstInvalid}`)?.focus();
      return;
    }
    setComplete(true);
  }

  function edit() {
    setComplete(false);
    form.current?.querySelector<HTMLInputElement>('#contact-name')?.focus();
  }

  return (
    <form ref={form} className={styles.form} method="dialog" noValidate onSubmit={preview} aria-describedby="contact-preview-note">
      <p id="contact-preview-note" className={styles.previewNote}>Preview mode — messages are not sent.</p>
      <div className={styles.field}>
        <label htmlFor="contact-name">Your name <span className={styles.required}>(required)</span></label>
        <input id="contact-name" type="text" autoComplete="name" required maxLength={100}
          value={values.name} readOnly={complete} onChange={(event) => setValues({ ...values, name: event.target.value })}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
        {errors.name && <p className={styles.error} id="contact-name-error">{errors.name}</p>}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">Email address <span className={styles.required}>(required)</span></label>
        <input id="contact-email" type="email" autoComplete="email" required maxLength={254}
          value={values.email} readOnly={complete} onChange={(event) => setValues({ ...values, email: event.target.value })}
          aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
        {errors.email && <p className={styles.error} id="contact-email-error">{errors.email}</p>}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-message">What would you like to build with us? <span className={styles.required}>(required)</span></label>
        <textarea id="contact-message" rows={4} autoComplete="off" required maxLength={4000}
          value={values.message} readOnly={complete} onChange={(event) => setValues({ ...values, message: event.target.value })}
          aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'contact-message-error' : undefined} />
        {errors.message && <p className={styles.error} id="contact-message-error">{errors.message}</p>}
      </div>
      <div className={styles.actions}>
        <p className={styles.privacy}>Your draft stays in this page.<br /><a href="/privacy/">Privacy notice <span aria-hidden="true">↗</span></a></p>
        {complete ? <button type="button" className={styles.button} onClick={edit}>Edit message</button> :
          <button type="submit" className={styles.button} disabled={!ready}>Preview message <span aria-hidden="true">↗</span></button>}
      </div>
      <p className={styles.confirmation} role="status">{complete ? 'Preview complete. No message was sent.' : ''}</p>
      <noscript><p className={styles.previewNote}>Enable JavaScript to preview a message. This form does not send messages.</p></noscript>
    </form>
  );
}
