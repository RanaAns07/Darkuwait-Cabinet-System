import axios from 'axios';


export const getPrice = async (priceByMaterial: object) => {
  try {
    const response = await axios.post('http://dar-cabinet/api/prices', priceByMaterial);
    console.log("================================");
    return response.data;
  } catch (error) {
    console.error('Fetch error:', error);
    return;
  }
}
