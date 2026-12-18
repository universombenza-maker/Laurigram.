export const ADMIN_EMAIL = "francislisboa5@gmail.com";
export function isAdminEmail(email?: string | null) {
  return email?.toLowerCase() === ADMIN_EMAIL;
}