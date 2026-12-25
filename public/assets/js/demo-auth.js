/* Browser-local demo password helpers. Not a server authentication system. */
(function (root) {
  'use strict';
  const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  const unhex = value => Uint8Array.from(value.match(/.{2}/g) || [], byte => parseInt(byte, 16));
  async function derive(password, salt) {
    const source = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 210000 }, source, 256));
  }
  const helper = {
    async create(password) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      return { passwordHash: await derive(password, salt), passwordSalt: hex(salt) };
    },
    async verify(record, password) {
      if (!record || typeof password !== 'string') return false;
      if (record.passwordHash && record.passwordSalt) return (await derive(password, unhex(record.passwordSalt))) === record.passwordHash;
      return typeof record.password === 'string' && record.password === password; // migrate only after successful verification
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = helper;
  else root.DemoAuth = helper;
})(globalThis);
