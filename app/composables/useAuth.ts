import type { ReviewsUCUser } from '~/types/user'

export const useUser = () => useState<ReviewsUCUser | null>('user', () => null)

export const useAuthInitialized = () => useState<boolean>('authInitialized', () => false)

export const useAuth = () => {
  const user = useUser()
  const initialized = useAuthInitialized()
  
  const isAuthenticated = computed(() => !!user.value)
  
  const isUCEmail = (email: string): boolean => {
    return email.toLowerCase().endsWith('@uc.cl')
  }

  return {
    user,
    initialized,
    isAuthenticated,
    isUCEmail
  }
}
