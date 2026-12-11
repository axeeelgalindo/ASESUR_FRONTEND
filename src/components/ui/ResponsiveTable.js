import { Children, cloneElement, createElement, isValidElement } from 'react';

// Un único árbol conserva los controles, datos y handlers originales.
// En móvil cada fila se presenta como tarjeta; en escritorio sigue siendo tabla.
export function ResponsiveTable({ children, className = '', ...props }) {
  const sections = Children.toArray(children);
  const head = sections.find(node => isValidElement(node) && node.type === 'thead');
  const headingRow = head && Children.toArray(head.props.children).find(isValidElement);
  const headings = headingRow ? Children.toArray(headingRow.props.children).filter(isValidElement).map(cell => cell.props.children) : [];
  const body = section => cloneElement(section, {
    role: 'rowgroup',
    className: `${section.props.className || ''} max-lg:grid max-lg:gap-3 max-lg:divide-y-0`,
  }, Children.toArray(section.props.children).map(row => {
    if (!isValidElement(row) || row.type !== 'tr') return row;
    return cloneElement(row, {
      role: 'row',
      className: `${row.props.className || ''} max-lg:grid max-lg:min-w-0 max-lg:rounded-2xl max-lg:border max-lg:border-outline-variant/30 max-lg:bg-surface-container-lowest max-lg:p-3`,
    }, Children.toArray(row.props.children).map((cell, index) => {
      if (!isValidElement(cell) || cell.type !== 'td') return cell;
      const spanning = Number(cell.props.colSpan || 1) > 1;
      const label = headings[index];
      return cloneElement(cell, {
        role: 'cell',
        className: `${cell.props.className || ''} max-lg:!block max-lg:!min-w-0 max-lg:!w-full max-lg:!px-2 max-lg:!py-2 max-lg:!whitespace-normal max-lg:[overflow-wrap:anywhere]`,
      }, spanning ? cell.props.children : [
        createElement('span', { key: 'label', className: 'mb-1 block text-[10px] font-bold uppercase tracking-wide text-on-surface-variant lg:hidden' }, label || 'Acciones'),
        createElement('div', { key: 'value', className: 'min-w-0 max-w-full whitespace-normal [overflow-wrap:anywhere] [&>div]:max-lg:flex-wrap [&>div]:max-lg:gap-2 lg:contents' }, cell.props.children),
      ]);
    }));
  }));
  return createElement('table', {
    ...props, role: 'table', className: `${className} max-lg:block max-lg:w-full max-lg:min-w-0 max-lg:border-separate [&_button]:max-lg:min-h-11 [&_button]:max-lg:min-w-11 [&_.whitespace-nowrap]:max-lg:whitespace-normal [&_.truncate]:max-lg:whitespace-normal [&_.truncate]:max-lg:overflow-visible [&_.truncate]:max-lg:text-clip [&_.line-clamp-1]:max-lg:line-clamp-none [&_.line-clamp-2]:max-lg:line-clamp-none`,
  }, sections.map(section => {
    if (!isValidElement(section)) return section;
    if (section.type === 'thead') return cloneElement(section, { role: 'rowgroup', className: `${section.props.className || ''} hidden lg:table-header-group` });
    if (section.type === 'tbody') return body(section);
    return section;
  }));
}
