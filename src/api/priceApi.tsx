import axios from "axios";
import { API_GET_PRICE, CREATE_MODEL_PRICE, DELETE_MODEL_PRICE, UPDATE_MODEL_PRICE, GET_MEASUREMENTS } from '../apiURL/endpoints';

export const getPrice = async (price: any) => {
  try {
    const response = await axios.put(UPDATE_MODEL_PRICE, price);
    return response.data;
  } catch (error) {
    console.error("Fetch error:", error);
    return;
  }
};
export const getBaseModelPrice = async (priceData: object) => {
  try {
    const response = await axios.post(`${CREATE_MODEL_PRICE}`, priceData);
    return response.data;
  } catch (error) {
    console.error("Fetch error:", error);
    return;
  }
}
export const delPrice = async (uuid: any) => {
  try {
    const response = await axios.delete(`${DELETE_MODEL_PRICE}/${uuid}`);
    return response.data;
  } catch (error) {
    console.error("Fetch error:", error);
    return;
  }
}

