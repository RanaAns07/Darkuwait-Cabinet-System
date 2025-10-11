import axios from "axios";
import { API_GET_PRICE, CREATE_MODEL_PRICE, DELETE_MODEL_PRICE, UPDATE_MODEL_PRICE, GET_MEASUREMENTS } from '../apiURL/endpoints';

export const getPrice = async (price: any) => {
  try {
    const apiPayload = {
      categories: [{
        category: price.material === "Cleaf" ? "A" :
                  price.material === "Egger" ? "B" : "C",
        components: {
          doors: price.component === "Door" ? price.count : 0,
          frame: price.component === "Frame" ? price.count : 0,
          shelves: price.component === "Shelf" ? price.count : 0,
          drawers: price.component === "Drawer" ? price.count : 0
        }
      }]
    };

    const response = await axios.post(API_GET_PRICE, apiPayload);

    // Einfach den total-Preis aus der Response nehmen
    return {
      component: price.component,
      subPrice: response.data.total || 0
    };

  } catch (error: any) {
    console.error("API Error:", error.response?.data);
    return { component: price.component, subPrice: 0 };
  }
};
export const getBaseModelPrice = async (priceData: object) => {
  try {
    const response = await axios.post(`${CREATE_MODEL_PRICE}`, priceData);
    return response.data;
  } catch (error: any) {
    console.error("Fetch error:", error);
    if (error.response) {
      console.error("Backend response:", error.response.status, error.response.data);
    }
    throw error; // Re-throw für besseres Error Handling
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

