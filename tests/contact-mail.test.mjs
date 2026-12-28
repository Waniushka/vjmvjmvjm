import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import { contactMail } from '../src/lib/contact-mail.mjs';

const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
const JPG = Buffer.from('ffd8ffe000104a46', 'hex');
const base = { nom: 'Ana', email: 'ana@example.com', message: 'Bonjour' };
const files = { 'https://f/a': JPG, 'https://f/b': PNG, 'https://f/c': Buffer.from('<html>') };
const fetchFile = async (url) => new Response(files[url], { status: files[url] ? 200 : 404 });
const mail = (data) => contactMail({ ...base, ...data }, 'v@example.com', fetchFile);

test('photo et dessin partent en pièces jointes, réponse vers le visiteur', async () => {
  const m = await mail({ image: 'https://f/a', dessin: { url: 'https://f/b' } });
  assert.deepEqual(m.attachments.map((a) => a.filename).sort(), ['dessin.png', 'image.jpg']);
  assert.equal(m.replyTo.address, 'ana@example.com');
  const { message } = await nodemailer.createTransport({ streamTransport: true, buffer: true }).sendMail(m);
  assert.match(message.toString(), /Content-Disposition: attachment; filename=image\.jpg/);
  assert.ok(message.toString().includes(JPG.toString('base64')));
});

test('sans fichier, le texte part seul', async () => {
  const m = await mail({ image: '' });
  assert.equal(m.attachments.length, 0);
  assert.match(m.text, /Bonjour$/);
});

test('fichier introuvable, faux ou non https : le lien reste dans le texte', async () => {
  for (const url of ['https://f/absent', 'https://f/c', 'file:///etc/passwd']) {
    const m = await mail({ image: url });
    assert.equal(m.attachments.length, 0);
    assert.ok(m.text.includes(url));
  }
});
