import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h, Children } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResponsiveTable } from '../src/components/ui/ResponsiveTable.js';
import { navigationForRole } from '../src/components/sidebar/navigation.mjs';

function sample(onOpen, onAction) {
  return { className: 'w-full', 'aria-label': 'Casos', children: [
    h('thead', { key: 'head' }, h('tr', null, h('th', null, 'Folio'), h('th', null, 'Cliente'), h('th', null, 'Acciones'))),
    h('tbody', { key: 'body' }, h('tr', { onClick: onOpen }, h('td', null, 'CAS-38'), h('td', null, 'Cliente de prueba'), h('td', null, h('button', { onClick: onAction }, 'Editar')))),
  ] };
}
test('La tabla presenta cada campo en tarjeta sin duplicar datos ni acciones', () => {
  const html = renderToStaticMarkup(h(ResponsiveTable, sample()));
  assert.equal((html.match(/CAS-38/g) || []).length, 1);
  assert.equal((html.match(/>Editar</g) || []).length, 1);
  for (const value of ['Folio', 'Cliente', 'Acciones', 'Cliente de prueba']) assert.ok(html.includes(value));
  assert.ok(html.includes('max-lg:grid')); assert.ok(html.includes('hidden lg:table-header-group'));
  assert.ok(!html.includes('overflow-x-auto'));
});
test('Cambiar la presentación mantiene los handlers originales y filas vacías', () => {
  const open = () => {}, action = () => {};
  const table = ResponsiveTable(sample(open, action));
  const body = Children.toArray(table.props.children).find(e => e.type === 'tbody');
  const row = Children.toArray(body.props.children)[0];
  assert.equal(row.props.onClick, open);
  const cell = Children.toArray(row.props.children)[2];
  const value = Children.toArray(cell.props.children).find(e => e.type === 'div');
  assert.equal(value.props.children.props.onClick, action);
  const html = renderToStaticMarkup(h(ResponsiveTable, null, h('tbody', null, h('tr', null, h('td', { colSpan: 5 }, 'Sin resultados')))));
  assert.ok(html.includes('colSpan="5"')); assert.ok(html.includes('Sin resultados')); assert.ok(!html.includes('>Acciones<'));
});
test('La navegación móvil y escritorio conserva los permisos de cada rol', () => {
  const paths = role => navigationForRole(role).map(item => item.href);
  assert.deepEqual(paths('CAPTADOR'), ['/captaciones']);
  for (const role of ['ASESOR', 'INSPECTOR', 'OPERACIONES', 'FINANZAS', 'GERENTE', 'SUPERADMIN', 'ESTADISTICO']) {
    assert.ok(!paths(role).includes('/usuarios')); assert.ok(!paths(role).includes('/configuracion')); assert.ok(!paths(role).includes('/tickets'));
  }
  assert.ok(!paths('MASTER').includes('/tickets'));
  for (const access of ['global', 'own', 'support']) {
    assert.ok(navigationForRole('ASESOR', access).some(item => item.href === '/tickets'));
  }
  assert.ok(!paths('ASESOR').includes('/historial'));
  assert.ok(paths('MASTER').includes('/usuarios')); assert.ok(paths('MASTER').includes('/configuracion'));
});
