export type ContactValues = { name: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) errors.name = 'Enter your name.';
  else if (name.length > 100) errors.name = 'Keep your name to 100 characters or fewer.';

  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > 254) errors.email = 'Keep your email address to 254 characters or fewer.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address, such as you@example.eu.';

  if (!message) errors.message = 'Enter a message.';
  else if (message.length > 4000) errors.message = 'Keep your message to 4,000 characters or fewer.';

  return errors;
}
