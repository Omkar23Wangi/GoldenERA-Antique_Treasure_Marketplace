// Utility functions for authentication and user data management

export interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string | {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
}

/**
 * Get user data from localStorage
 * @returns UserData object or null if not found
 */
export function getUserData(): UserData | null {
  try {
    const userDataStr = localStorage.getItem('userData');
    if (userDataStr) {
      return JSON.parse(userDataStr);
    }
    return null;
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error);
    return null;
  }
}

/**
 * Set user data in localStorage
 * @param userData User data to store
 */
export function setUserData(userData: UserData): void {
  try {
    localStorage.setItem('userData', JSON.stringify(userData));
  } catch (error) {
    console.error('Error storing user data in localStorage:', error);
  }
}

/**
 * Clear user data from localStorage
 */
export function clearUserData(): void {
  localStorage.removeItem('userData');
  localStorage.removeItem('registrationEmail');
}

/**
 * Update user data in localStorage
 * @param userData Partial user data to update
 * @returns Updated UserData object or null if failed
 */
export function updateUserData(userData: Partial<UserData>): UserData | null {
  try {
    const existingData = getUserData();
    if (!existingData) {
      console.error('No user data found to update');
      return null;
    }
    
    const updatedData = {
      ...existingData,
      ...userData,
      address: userData.address !== undefined ? userData.address : existingData.address
    };
    
    localStorage.setItem('userData', JSON.stringify(updatedData));
    return updatedData;
  } catch (error) {
    console.error('Error updating user data in localStorage:', error);
    return null;
  }
}

/**
 * Get user's initials from their name
 * @param name User's full name
 * @returns User's initials (e.g., "JD" for "John Doe")
 */
export function getUserInitials(name: string): string {
  if (!name) return 'U';
  const names = name.split(' ');
  if (names.length === 1) return names[0].charAt(0).toUpperCase();
  return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
}