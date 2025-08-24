import { useEffect } from 'react';
import { useAuthStore } from '@/app/store/auth';
import { api } from '@/shared/api';

/**
 * A hook to simulate a silent refresh of the authentication token.
 * On initial application load, if a user exists in storage but there is no token,
 * this hook will attempt to fetch a new token.
 */
export const useSilentRefresh = () => {
  const { user, token, setToken, setUser } = useAuthStore();

  useEffect(() => {
    const refreshToken = async () => {
      if (user && !token) {
        try {
          // In a real app, this would be a call to a /refresh endpoint
          // Here, we simulate it by re-logging in with the user's credentials
          // This is a limitation of json-server-auth
          const response = await api.post('/login', {
            email: user.email,
            password: 'password', // This is a placeholder
          });
          const { accessToken, user: refreshedUser } = response.data;
          setToken(accessToken);
          setUser(refreshedUser);
        } catch (error) {
          console.error('Silent refresh failed', error);
          setUser(null);
        }
      }
    };

    refreshToken();
  }, [user, token, setToken, setUser]);
};
