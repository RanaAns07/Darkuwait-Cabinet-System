import axios from 'axios';
import { GET_ALL_MATERIAL } from '../apiURL/endpoints';


export const getMaterialList = async () => {
  try {
    const response = await axios.get(GET_ALL_MATERIAL);
    return response.data;
  } catch (error) {
    console.error('Fetch error:', error);
  }
}
