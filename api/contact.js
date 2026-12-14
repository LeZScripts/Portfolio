import mongoose from 'mongoose';

const Message = mongoose.models.Message || mongoose.model('Message', new mongoose.Schema({
  name: String, email: String, subject: String, message: String,
  createdAt: { type: Date, default: Date.now }
}));

export default async function contact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  const field = key => typeof req.body?.[key] === 'string' ? req.body[key].trim() : '';
  const name = field('name');
  const email = field('email');
  const subject = field('subject');
  const message = field('message');
  if (!name || !message || name.length > 100 || message.length > 5000 ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      subject.length > 160 || /[\r\n]/.test(name + subject)) {
    return res.status(400).json({ error: 'Check your name, email and message.' });
  }

  const { RESEND_API_KEY, MONGODB_URI } = process.env;
  if (!RESEND_API_KEY && !MONGODB_URI) {
    return res.status(503).json({ error: 'Contact service unavailable.' });
  }
  try {
    if (MONGODB_URI) {
      await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
      await Message.create({ name, email, subject, message });
    }
    if (RESEND_API_KEY) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + RESEND_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
          to: ['zlekhit@gmail.com'],
          reply_to: email,
          subject: '[Portfolio] ' + (subject || 'New message'),
          text: 'From: ' + name + ' <' + email + '>\n\n' + message
        }),
        signal: AbortSignal.timeout(7000)
      });
      if (!response.ok || !(await response.json()).id) {
        throw new Error('Email rejected');
      }
    }
    return res.status(201).json({ success: true });
  } catch {
    return res.status(502).json({ error: 'Could not confirm delivery.' });
  }
}
