export function navigationForRole(role, ticketAccess) {
  return [
    ...(role !== 'CAPTADOR' ? [{ href: '/dashboard', icon: 'dashboard', label: 'Dashboard' }] : []),
    { href: '/captaciones', icon: 'payments', label: 'Captaciones' },
    ...(role !== 'CAPTADOR' ? [
      { href: '/pre-siniestro', icon: 'fact_check', label: 'Pre-Siniestros' },
      { href: '/siniestros', icon: 'emergency', label: 'Siniestros' },
    ] : []),
    ...(!['CAPTADOR', 'ASESOR'].includes(role) ? [{ href: '/historial', icon: 'history', label: 'Historial' }] : []),
    ...(role === 'MASTER' ? [
      { href: '/usuarios', icon: 'group', label: 'Usuarios' },
      { href: '/configuracion', icon: 'settings', label: 'Configuración' },
    ] : []),
    ...(ticketAccess ? [{ href: '/tickets', icon: 'confirmation_number', label: 'Tickets' }] : []),
  ];
}
