import axios from 'axios';


export const getModelList = async () => {
  try {
    const response = await axios.get('http://dar-cabinet/api/models');
    console.log(response.data.models);
  } catch (error) {
    console.error('Fetch error:', error);
  }
}


export const putStagedModels = async (modelInfo:[]) => {
  try {
    await axios.put('http://dar-cabinet/api/models', modelInfo);
  } catch (error) {
    console.error('Fetch error:', error);
  }
}