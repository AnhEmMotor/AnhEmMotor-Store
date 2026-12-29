export const useCommentService = () => {
  const api = useAxios();

  const getComments = async (articleType, articleSlug) => {
    const response = await api.get('/NewsComments/GetPublicComments', {
      params: { articleType, articleSlug },
    });
    return response?.data || response;
  };

  const createComment = async (data) => {
    const response = await api.post('/NewsComments/CreatePublicComment', data);
    return response?.data || response;
  };

  return {
    getComments,
    createComment,
  };
};
