import { useState } from 'react';

// Web3Forms public form identifier, intended for client-side use.
const accessKey = 'bc71613b-daf5-4511-94a8-ff17dc444b0d';

export default function ContactCard() {
  const [status, setStatus] = useState('');
  const sending = status === 'sending';

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (sending || data.has('botcheck')) return;
    if (!data.get('name').trim() || !data.get('message').trim()) {
      setStatus('invalid');
      return;
    }
    data.set('access_key', accessKey);
    data.set('subject', 'New message from your portfolio');
    setStatus('sending');
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: data,
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok || !(await response.json()).success) throw new Error('Submission failed');
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <form className="contact-card" aria-label="Send a message" onSubmit={submit}
      onChange={() => { if (!sending && status) setStatus(''); }}>
      <h3>Send a message<span>.</span></h3>
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} autoComplete="off" />
      <label>Name<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} required readOnly={sending} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required readOnly={sending} /></label>
      <label>Message<textarea name="message" rows={3} maxLength={3000} placeholder="What would you like to build?" required readOnly={sending}
        onWheel={event => { if (event.currentTarget.scrollHeight > event.currentTarget.clientHeight) event.stopPropagation(); }} /></label>
      <button disabled={sending}>{sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span></button>
      <div role="status">
        {status === 'sent' && 'Thanks! Your message was sent.'}
        {status === 'invalid' && 'Please enter your name and a message.'}
        {status === 'error' && <>Couldn’t send. Try again or <a href="mailto:zlekhit@gmail.com">email me directly</a>.</>}
      </div>
    </form>
  );
}
