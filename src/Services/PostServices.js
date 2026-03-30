import axios from 'axios';


export const createPost = async (postOb) => {
  const response = await axios.post(
    'https://jsonplaceholder.typicode.com/posts',
    postOb
  );
  return response.data;
};

export  const getPost =async () => {
  const response=  await axios.get('https://jsonplaceholder.typicode.com/posts')
  return response.data;

};
