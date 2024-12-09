import axios from "axios";

export const getPrice = async (priceByMaterial: object) => {
  try {
    const response = await axios.post(
      "http://51.20.103.181:3500/materials/calculate-price",
      priceByMaterial
    );
    console.log("================================", response);
    return response.data;
  } catch (error) {
    console.error("Fetch error:", error);
    return;
  }
};
