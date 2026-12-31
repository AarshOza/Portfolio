import { useRef, useState } from 'react';
import emailjs from '@emailjs/browser';

import { EMAIL } from '../data/profile.js';

const MISSING = {
  name: "Add your name so I know who's writing.",
  email: 'Add your email so I can reply.',
  message: 'Write a short message first.',
};

function problemWith({ name, value, validity }) {
  if (!value.trim() && !validity.typeMismatch) return MISSING[name];
  return validity.valid ? '' : 'That email looks incomplete. It should look like name@example.com.';
}

const LABELS = { sending: 'Sending…', failed: 'Try again', offline: 'Try again' };

export default function ContactForm() {
  const form = useRef(null);
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState('ready'); // ready, sending, sent, failed or offline
  const [last, setLast] = useState({}); // what was sent, or would be now
  const sending = phase === 'sending';

  const check = (field) => {
    const problem = problemWith(field);
    setErrors((current) => ({ ...current, [field.name]: problem }));
    return !problem;
  };

  const read = () => Object.fromEntries(['name', 'email', 'message']
    .map((name) => [name, form.current.elements[name].value.trim()]));

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    setPhase('ready');
    const { name, email, message } = form.current.elements;
    const wrong = [name, email, message].filter((field) => !check(field));
    if (wrong.length) {
      wrong[0].focus();
      return;
    }

    const values = read();
    setLast(values);
    setPhase('sending');
    try {
      // EmailJS ids and public key: meant to be visible in the page.
      await emailjs.send('service_vm0usri', 'template_p04jl94', {
        from_name: values.email,
        to_name: EMAIL,
        message: values.message,
        name: values.name,
      }, { publicKey: 'user_2VZT14aZocQVYvGkIImPa' });
      form.current?.reset();
      setPhase('sent');
    } catch {
      setPhase(navigator.onLine ? 'failed' : 'offline');
    }
  };

  const field = (name) => ({
    id: name,
    name,
    required: true,
    readOnly: sending,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    onBlur: ({ target }) => target.value && check(target),
    onChange: ({ target }) => errors[name] && check(target),
  });
  const error = (name) => errors[name] && <span className="err" id={`${name}-error`}>{errors[name]}</span>;

  return (
    <form noValidate ref={form} onSubmit={submit} onChange={() => phase === 'failed' && setLast(read())}>
      <div className="field">
        <label htmlFor="name">Full name</label>
        <input autoComplete="name" {...field('name')} />
        {error('name')}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input type="email" pattern=".+@.+\..+" autoComplete="email" {...field('email')} />
        {error('email')}
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea rows="5" {...field('message')} />
        {error('message')}
      </div>

      {/* Pressing Send must not blur the field first: its error would push the button away from the click. */}
      <button className="btn" aria-disabled={sending} onMouseDown={(event) => event.preventDefault()}>
        {LABELS[phase] ?? 'Send message'}
      </button>

      <p className="status" role="status">
        {sending && 'Sending your message…'}
        {phase === 'sent' && `Thanks, ${last.name}. Your message has been sent.`}
      </p>
      <div role="alert">
        {phase === 'failed' && (
          <div className="failed">
            <strong>Your message couldn't be sent.</strong>
            <span>Everything you wrote is still here. Try again, or send it from your own email app.</span>
            <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Message from ${last.name}`)}&body=${encodeURIComponent(last.message)}`}>Email it instead</a>
          </div>
        )}
        {phase === 'offline' && (
          <div className="failed">
            <strong>You're offline, so your message wasn't sent.</strong>
            <span>Everything you wrote is still here. Reconnect, then try again.</span>
          </div>
        )}
      </div>
    </form>
  );
}
