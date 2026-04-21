import { useQuery } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import useAuthStore from '../stores/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, login, logout, updateUser } = useAuthStore();

  // Validate session on mount
  useQuery({
    queryKey: ['auth', 'validate', user?.id],
    queryFn: () => authApi.getUserById(user.id),
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000,
    retry: false,
    onError: () => logout(),
  });

  return { user, isAuthenticated, login, logout, updateUser };
};
