import axios from "axios";
import { API_GET_PRICE } from '../apiURL/endpoints';
export const getPrice = async (priceByMaterial: object) => {
  try {
    const response = await axios.post(API_GET_PRICE, priceByMaterial);
    return response.data;
  } catch (error) {
    console.error("Fetch error:", error);
    return;
  }
};
