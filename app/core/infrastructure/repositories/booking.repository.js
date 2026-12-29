export const bookingRepository = {
  async createBooking(bookingData) {
    const axios = useAxios();
    const response = await axios.post('/Bookings/Create', bookingData);
    return response.data;
  },
};
