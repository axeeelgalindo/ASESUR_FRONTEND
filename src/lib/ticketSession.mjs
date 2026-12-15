const allowedAccess = new Set(['own', 'global', 'support']);

// Consultar la API al renovar la sesión evita conservar permisos antiguos.
export async function refreshTicketAccess(token, getCurrentUser) {
  token.ticketAccess = null;
  if (!token.backendToken || !token.sub) return token;

  try {
    const user = await getCurrentUser(token.backendToken);
    if (user?.id === token.sub && user.activo === true && allowedAccess.has(user.ticketAccess)) {
      token.ticketAccess = user.ticketAccess;
    }
  } catch {
    // Si no se puede comprobar el acceso, el módulo permanece oculto.
  }
  return token;
}
