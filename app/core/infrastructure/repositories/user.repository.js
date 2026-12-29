export const userRepository = {
  async getUserProfile() {
    const axios = useAxios();
    const response = await axios.get('/User/GetCurrentUser');
    return response.data;
  },

  async updateProfile(profileData) {
    const axios = useAxios();
    const response = await axios.put('/User/UpdateCurrentUser', profileData);
    return response.data;
  },

  async changePassword(passwordData) {
    const axios = useAxios();
    const response = await axios.post('/User/ChangePasswordCurrentUser', passwordData);
    return response.data;
  },

  async updateAvatar(avatarData) {
    const axios = useAxios();
    const response = await axios.post('/User/UploadAvatar', avatarData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
