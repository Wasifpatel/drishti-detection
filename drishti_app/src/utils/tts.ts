import Tts from "react-native-tts";


export const initializeTts = async () => {
    try {
        await Tts.speak("Text to speech initialized.");
        console.log("TTS initialized successfully.");
    } catch (error) {
        console.error("Failed to initailize TTS: ", error);
    }
};

export const speak = async (text: string) => {
    try {
        await Tts.speak(text);
    } catch (error) {
        console.error("Failed to speak text: ", error);
    }
};

export const stop = async () => {
    try {
        await Tts.stop();
    } catch (error) {   
        console.error("Failed to stop TTS: ", error);
    }
};