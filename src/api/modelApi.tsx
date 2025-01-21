import axios from 'axios';
import { GET_ALL_DESIGN_MODELS } from '../apiURL/endpoints';

export const getModelList = async () => {
  try {
    const response = await axios.get('http://dar-cabinet/api/models');
  } catch (error) {
    console.error('Fetch error:', error);
  }
}

export const putStagedModels = async (modelInfo: []) => {
  try {
    await axios.put('http://dar-cabinet/api/models', modelInfo);
  } catch (error) {
    console.error('Fetch error:', error);
  }
}

export const getAllDesignModels = async () => {
  try {
    const response = await axios.get(GET_ALL_DESIGN_MODELS, { timeout: 200000 });
    // fetch(response.data[0].thumbnailSrc)
    //   .then(response => {
    //     console.log('Response status:', response.status)
    //     console.log('Content type:', response.headers.get('content-type'))
    //     console.log('Response:', response)
    //   })
    //   .catch(error => console.error('Fetch error:', error))

    return response.data;
  } catch (error) {
    console.error('Fetch error:', error);
  }
}

