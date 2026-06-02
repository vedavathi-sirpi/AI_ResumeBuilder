import { useAuthStore } from '../store/store.js';

export const useApi = () => {
  const { accessToken } = useAuthStore();

  const getAuthHeader = () => ({
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return { getAuthHeader, accessToken };
};

export const useAuth = () => {
  const auth = useAuthStore();
  return {
    user: auth.user,
    isAuthenticated: !!auth.accessToken,
    login: auth.login,
    signup: auth.signup,
    logout: auth.logout,
    getProfile: auth.getProfile,
  };
};

export default useApi;
