import test from 'node:test';
import assert from 'node:assert/strict';
import { refreshTicketAccess } from '../src/lib/ticketSession.mjs';
import { navigationForRole } from '../src/components/sidebar/navigation.mjs';

test('Rodrigo recupera Tickets en una sesión anterior al permiso ticketAccess', async () => {
  const token = { sub: 'rodrigo', rol: 'SUPERADMIN', backendToken: 'test-token' };
  await refreshTicketAccess(token, async bearer => {
    assert.equal(bearer, 'test-token');
    return { id: 'rodrigo', activo: true, ticketAccess: 'global' };
  });
  assert.equal(token.ticketAccess, 'global');
  assert.ok(navigationForRole(token.rol, token.ticketAccess).some(item => item.href === '/tickets'));
});

test('José pierde Tickets aunque su sesión conserve el permiso anterior', async () => {
  const token = { sub: 'jose', backendToken: 'test-token', ticketAccess: 'own' };
  await refreshTicketAccess(token, async () => ({ id: 'jose', activo: true, ticketAccess: null }));
  assert.equal(token.ticketAccess, null);
  assert.ok(!navigationForRole('ASESOR', token.ticketAccess).some(item => item.href === '/tickets'));
});

test('La sesión actualiza cambios de acceso sin exigir otro inicio de sesión', async () => {
  for (const ticketAccess of ['own', 'global', 'support']) {
    const token = { sub: 'user', backendToken: 'test-token', ticketAccess: null };
    await refreshTicketAccess(token, async () => ({ id: 'user', activo: true, ticketAccess }));
    assert.equal(token.ticketAccess, ticketAccess);
  }
});

test('No se conserva acceso con una cuenta inactiva, otra identidad o permisos inválidos', async () => {
  for (const user of [
    { id: 'user', activo: false, ticketAccess: 'global' },
    { id: 'other', activo: true, ticketAccess: 'global' },
    { id: 'user', activo: true, ticketAccess: 'admin' },
    { id: 'user', activo: true },
  ]) {
    const token = { sub: 'user', backendToken: 'test-token', ticketAccess: 'global' };
    await refreshTicketAccess(token, async () => user);
    assert.equal(token.ticketAccess, null);
  }
});

test('Un fallo de API oculta Tickets y permite recuperar el acceso al reintentar', async () => {
  const token = { sub: 'user', backendToken: 'test-token', ticketAccess: 'global' };
  await refreshTicketAccess(token, async () => { throw new Error('API unavailable'); });
  assert.equal(token.ticketAccess, null);
  await refreshTicketAccess(token, async () => ({ id: 'user', activo: true, ticketAccess: 'global' }));
  assert.equal(token.ticketAccess, 'global');
});

test('No se consulta la API sin una identidad y credencial de sesión', async () => {
  for (const token of [{ sub: 'user' }, { backendToken: 'test-token' }]) {
    await refreshTicketAccess(token, async () => assert.fail('No debería consultar la API'));
    assert.equal(token.ticketAccess, null);
  }
});
