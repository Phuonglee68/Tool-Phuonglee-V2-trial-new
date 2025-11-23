
import { GoogleGenAI } from "@google/genai";
import { AspectRatio } from "../types";

// Helper to convert File to Base64
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Helper to convert Base64 string to Uint8Array
const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Helper to add WAV header to raw PCM data
const addWavHeader = (pcmData: Uint8Array, sampleRate: number = 24000, numChannels: number = 1, bitDepth: number = 16): ArrayBuffer => {
  const headerLength = 44;
  const dataLength = pcmData.length;
  const buffer = new ArrayBuffer(headerLength + dataLength);
  const view = new DataView(buffer);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // RIFF chunk length
  view.setUint32(4, 36 + dataLength, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (1 = PCM)
  view.setUint16(20, 1, true);
  // channel count
  view.setUint16(22, numChannels, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, numChannels * (bitDepth / 8), true);
  // bits per sample
  view.setUint16(34, bitDepth, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, dataLength, true);

  // Copy PCM data
  const dest = new Uint8Array(buffer, headerLength);
  dest.set(pcmData);

  return buffer;
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

export const generateAdImages = async (
  modelFile: File | null,
  outfitFile: File | null,
  productFile: File | null,
  context: string,
  ratio: AspectRatio
): Promise<string[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image'; 

    // Prepare parts
    const parts: any[] = [];
    let promptText = "Create a high-quality, photorealistic advertising image.";

    if (modelFile) {
      const modelBase64 = await fileToGenerativePart(modelFile);
      parts.push({ inlineData: { mimeType: modelFile.type, data: modelBase64 } });
      promptText += " Use the person in the first image as the model.";
    }
    if (outfitFile) {
      const outfitBase64 = await fileToGenerativePart(outfitFile);
      parts.push({ inlineData: { mimeType: outfitFile.type, data: outfitBase64 } });
      promptText += " The model should be wearing the outfit shown in the second image.";
    }
    if (productFile) {
      const productBase64 = await fileToGenerativePart(productFile);
      parts.push({ inlineData: { mimeType: productFile.type, data: productBase64 } });
      promptText += " The model should be holding or interacting with the product shown in the third image.";
    }

    promptText += ` The background and context should be: "${context}". Ensure good lighting and professional composition.`;

    parts.push({ text: promptText });

    // Function to make a single request
    const makeRequest = async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: ratio,
          }
        }
      });

      // Extract image
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    };

    // The user wants 2 images. We execute two parallel requests.
    const results = await Promise.all([makeRequest(), makeRequest()]);
    
    // Filter out nulls (failed generations)
    return results.filter((res): res is string => res !== null);

  } catch (error) {
    console.error("Error generating images:", error);
    throw error;
  }
};

export const generateProductShot = async (
  productFile: File,
  context: string,
  ratio: AspectRatio
): Promise<string[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image'; 

    const parts: any[] = [];
    const productBase64 = await fileToGenerativePart(productFile);
    
    parts.push({ inlineData: { mimeType: productFile.type, data: productBase64 } });
    
    const promptText = `Place this product in the following context: "${context}". 
    Ensure the product remains the main focus. The lighting should be professional studio quality or natural lighting matching the scene.
    Create a high-resolution, photorealistic product shot.`;

    parts.push({ text: promptText });

    const makeRequest = async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: ratio,
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    };

    // Execute two parallel requests
    const results = await Promise.all([makeRequest(), makeRequest()]);
    return results.filter((res): res is string => res !== null);

  } catch (error) {
    console.error("Error generating product shot:", error);
    throw error;
  }
};

export const generateTravelPhotos = async (
  portraitFile: File,
  destination: string,
  extraDescription: string,
  ratio: AspectRatio
): Promise<string[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image'; 

    const parts: any[] = [];
    const portraitBase64 = await fileToGenerativePart(portraitFile);
    
    parts.push({ inlineData: { mimeType: portraitFile.type, data: portraitBase64 } });
    
    let promptText = `Generate a photorealistic travel photo of the person in the provided image. 
    Place them in the following destination: "${destination}".
    Keep the face and body natural and consistent with the input image.
    The lighting should match the environment perfectly.`;

    if (extraDescription) {
      promptText += ` Additional details: ${extraDescription}.`;
    }
    
    promptText += ` Ensure high quality, professional travel photography style.`;

    parts.push({ text: promptText });

    const makeRequest = async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: ratio,
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    };

    // Execute two parallel requests
    const results = await Promise.all([makeRequest(), makeRequest()]);
    return results.filter((res): res is string => res !== null);

  } catch (error) {
    console.error("Error generating travel photos:", error);
    throw error;
  }
};

export const generateAvatar = async (
  portraitFile: File,
  style: string,
  extraDetail: string,
  ratio: AspectRatio
): Promise<string[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image'; 

    const parts: any[] = [];
    const portraitBase64 = await fileToGenerativePart(portraitFile);
    
    parts.push({ inlineData: { mimeType: portraitFile.type, data: portraitBase64 } });
    
    let promptText = `Create an AI avatar portrait based on the face in this image.
    Style: ${style}.
    Keep the facial features recognizable and consistent with the input person.
    Ensure the image is high quality, with good lighting, suitable for a social media profile picture.`;

    if (extraDetail) {
      promptText += ` Additional details: ${extraDetail}.`;
    }

    parts.push({ text: promptText });

    const makeRequest = async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: ratio,
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    };

    // Execute two parallel requests
    const results = await Promise.all([makeRequest(), makeRequest()]);
    return results.filter((res): res is string => res !== null);

  } catch (error) {
    console.error("Error generating avatar:", error);
    throw error;
  }
};

export const generateTextToImage = async (
  prompt: string,
  ratio: AspectRatio
): Promise<string[]> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image';

    const parts: any[] = [{ text: prompt }];

    const makeRequest = async () => {
      const response = await ai.models.generateContent({
        model: model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: ratio,
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      return null;
    };

    // Execute two parallel requests
    const results = await Promise.all([makeRequest(), makeRequest()]);
    return results.filter((res): res is string => res !== null);

  } catch (error) {
    console.error("Error generating text to image:", error);
    throw error;
  }
};

export const editImage = async (
  imageFile: File,
  prompt: string
): Promise<string | null> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image';

    const parts: any[] = [];
    const imageBase64 = await fileToGenerativePart(imageFile);
    
    // Add the image part first
    parts.push({ inlineData: { mimeType: imageFile.type, data: imageBase64 } });
    
    // Add the text instruction
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;

  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};

export const generatePromptFromImage = async (
  imageFile: File,
  userContext: string
): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Use 'gemini-2.5-flash' which supports multimodal input (text + image) to text output
    const model = 'gemini-2.5-flash'; 

    const parts: any[] = [];
    const imageBase64 = await fileToGenerativePart(imageFile);
    
    parts.push({ inlineData: { mimeType: imageFile.type, data: imageBase64 } });
    
    let promptText = `Analyze this image in detail and generate a comprehensive creative prompt or script based on it.`;
    
    if (userContext) {
      promptText += `\nUser context/request: "${userContext}".`;
    }

    promptText += `\nPlease structure the response with the following sections:
    1. **Visual Description**: A detailed description of the scene, subjects, and action.
    2. **Art Style & Mood**: The artistic style, lighting, color palette, and emotional tone.
    3. **Suggested Shot List / Scenario**: Ideas for camera angles or a short video script.
    4. **Stable Diffusion / Midjourney Prompt**: A refined, keyword-dense prompt suitable for AI image generation.`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts },
    });

    return response.text || "Could not generate prompt.";

  } catch (error) {
    console.error("Error generating prompt from image:", error);
    throw error;
  }
};

export const generateSpeech = async (
  text: string,
  voice: string
): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = "gemini-2.5-flash-preview-tts";

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [{ text }] },
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data generated");
    }

    // Convert Base64 to PCM
    const pcmData = base64ToUint8Array(base64Audio);
    
    // Add WAV Header
    const wavBuffer = addWavHeader(pcmData, 24000, 1, 16);
    
    // Create Blob
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
};

export const isolateProduct = async (
  imageFile: File,
  items: string[]
): Promise<string | null> => {
  try {
    if (!process.env.API_KEY) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = 'gemini-2.5-flash-image';

    const parts: any[] = [];
    const imageBase64 = await fileToGenerativePart(imageFile);

    parts.push({ inlineData: { mimeType: imageFile.type, data: imageBase64 } });

    const itemsText = items.length > 0 ? items.join(', ') : "the clothing products";
    // Prompt engineering for isolation
    const promptText = `Identify the ${itemsText} in this image. 
    Create a new image showing ONLY the ${itemsText} isolated on a pure white background. 
    Remove the original background and any person or objects not listed. 
    Ensure the ${itemsText} looks high quality and photorealistic.`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;

  } catch (error) {
    console.error("Error isolating product:", error);
    throw error;
  }
};
