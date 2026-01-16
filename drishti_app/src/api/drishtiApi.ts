import axios from "axios";

const API_BASE_URL = "http://192.168.141.125:8000/api/";

const drishtiApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "multipart/form-data",
    },
});

export const detectObjects = (imageData: FormData) => {
    return drishtiApi.post("detect/", imageData);
};

export const healthCheck = () => {
    return drishtiApi.get("health/");
};

export default drishtiApi;