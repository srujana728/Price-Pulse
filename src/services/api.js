const BASE_URL = "http://127.0.0.1:5000";

/**
 * Send pricing parameters to the ML backend and get a recommended price.
 * @param {Object} data - { manufacturing_cost, stock, quantity, rarity, demand }
 * @returns {Object|null} - { recommended_price, breakdown } or null on error
 */
export const getPricePrediction = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Server error");
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error.message);
    return null;
  }
};
