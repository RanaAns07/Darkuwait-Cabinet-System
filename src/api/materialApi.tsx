import axios from 'axios';


export const getMaterialList = async () => {
  try {
    const response = await axios.get('http://dar-cabinet/api/materials');
    console.log(response.data.models);
  } catch (error) {
    console.error('Fetch error:', error);
  }
}
