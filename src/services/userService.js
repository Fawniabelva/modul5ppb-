const USER_PROFILE_KEY = 'user_profile';
const USER_IDENTIFIER_KEY = 'user_identifier';

/**
 * Get or generate user identifier
 */
export const getUserIdentifier = () => {
  let userId = localStorage.getItem(USER_IDENTIFIER_KEY);
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(USER_IDENTIFIER_KEY, userId);
  }
  return userId;
};

/**
 * Get user profile from localStorage
 */
export const getUserProfile = () => {
  try {
    const profile = localStorage.getItem(USER_PROFILE_KEY);
    if (profile) {
      const parsed = JSON.parse(profile);
      const updatedProfile = {
        username: parsed.username?.trim() || 'Fawnia Belva', // pastikan username tidak kosong
        avatar: parsed.avatar || null,
        bio: parsed.bio || '',
        userId: parsed.userId || getUserIdentifier()
      };

      // Jika ada perubahan default, simpan kembali ke localStorage
      if (updatedProfile.username !== parsed.username) {
        localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
      }

      return updatedProfile;
    }

    // Jika belum ada profile, buat default
    const defaultProfile = {
      username: 'Fawnia Belva',
      avatar: null,
      bio: '',
      userId: getUserIdentifier()
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(defaultProfile));
    return defaultProfile;

  } catch (error) {
    const fallbackProfile = {
      username: 'Fawnia Belva',
      avatar: null,
      bio: '',
      userId: getUserIdentifier()
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(fallbackProfile));
    return fallbackProfile;
  }
};


/**
 * Save user profile to localStorage
 */
export const saveUserProfile = (profile) => {
  try {
    const userId = getUserIdentifier();
    const profileData = {
      ...profile,
      userId,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profileData));
    return { success: true, data: profileData };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Update user avatar
 */
export const updateAvatar = (avatarBase64) => {
  try {
    const profile = getUserProfile();
    profile.avatar = avatarBase64;
    return saveUserProfile(profile);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Update username
 */
export const updateUsername = (username) => {
  try {
    const profile = getUserProfile();
    // --- MODIFIKASI DI SINI ---
    profile.username = username.trim() || 'Fawnia Belva'; // Fallback jika input kosong
    return saveUserProfile(profile);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Update bio
 */
export const updateBio = (bio) => {
  try {
    const profile = getUserProfile();
    profile.bio = bio.trim();
    return saveUserProfile(profile);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

export default {
  getUserIdentifier,
  getUserProfile,
  saveUserProfile,
  updateAvatar,
  updateUsername,
  updateBio
};