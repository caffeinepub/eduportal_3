const SESSION_KEY = "eduportal_admin";
const ADMIN_PASSWORD = "12345678";

export function useAdminAuth() {
  const isAdmin = sessionStorage.getItem(SESSION_KEY) === "true";

  const login = (password: string): boolean => {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "true");
      return true;
    }
    return false;
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
  };

  return { isAdmin, login, logout };
}
