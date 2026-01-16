import React, {useEffect, useRef, useState} from "react";
import {Alert, StyleSheet, Text, TouchableOpacity, View} from "react-native";
import { Camera, useCameraDevice, useCameraPermission } from "react-native-vision-camera";
import RNFS from 'react-native-fs';
import RNFetchBlob from 'rn-fetch-blob';
import { speak } from "../../utils/tts";

const CameraScreen: React.FC = () => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice("back");
  const camera = useRef<Camera>(null);
  const [isActive, setIsActive] = useState(true);
  const [detectionResults, setDetectionResults] = useState<any[]>([]);

  const backendIP = "192.168.141.125";

    const [isAutoCaptureOn, setIsAutoCaptureOn] = useState(true);
    const [lastAnnouncedObjectId, setLastAnnouncedObjectId] = useState<number | null>(null);
    const [lastAnnouncedTime, setLastAnnouncedTime] = useState<number>(0);
    const [lastNoObjectAnnouncedTime, setLastNoObjectAnnouncedTime] = useState<number>(0);

    const ANNOUNCE_COOLDOWN_MS = 5000;
    const NO_OBJECT_COOLDOWN_MS = 10000;

    useEffect(() => {
        if(!hasPermission) {
            requestPermission();
        }
    }, [hasPermission, requestPermission]);

    useEffect(() => {
        let captureInterval: NodeJS.Timeout;
        if (isActive && isAutoCaptureOn) {
            captureInterval = setInterval(() => {
                takePicture();
            }, 3000); 
        }

        return () => {
            if (captureInterval) {
                clearInterval(captureInterval);
            }
        };
    }, [isActive, isAutoCaptureOn]);

    useEffect(() => {
        if (detectionResults.length > 0) {
            const sortedObjects = [...detectionResults].sort((a, b) => a.distance - b.distance);
            const closestObject = sortedObjects[0];
            const now = Date.now();

            if (closestObject.id !== lastAnnouncedObjectId || (now - lastAnnouncedTime > ANNOUNCE_COOLDOWN_MS && closestObject.id === lastAnnouncedObjectId)) {
                // Direction Logic
                const [x1, y1, x2, y2] = closestObject.box;
                const objectCenterX = (x1 + x2) / 2;
                // Assuming a standard camera width, but this is a placeholder.
                // A more robust solution would get the actual screen/camera width.
                const screenWidth = 4000; // Based on your logs, the photo width is 4000
                let direction = "in front of you";
                if (objectCenterX < screenWidth * 0.33) {
                    direction = "on your left";
                } else if (objectCenterX > screenWidth * 0.66) {
                    direction = "on your right";
                }

                const message = `${closestObject.label} ${direction} at ${closestObject.distance} meters.`;
                speak(message);
                setLastAnnouncedObjectId(closestObject.id);
                setLastAnnouncedTime(now);
            }
        } else {
            const now = Date.now();
            if (now - lastNoObjectAnnouncedTime > NO_OBJECT_COOLDOWN_MS) {
                speak("Nothing found.");
                setLastNoObjectAnnouncedTime(now);
            }
        }
    }, [detectionResults, lastAnnouncedObjectId, lastAnnouncedTime, lastNoObjectAnnouncedTime]);

    const testBackendConnection = async () => {
        try {
            const healthUrl = `http://${backendIP}:8000/api/health/`;
            console.log(`Testing connection to: ${healthUrl}`);

            const response = await fetch(healthUrl);
            const data = await response.json();
            if(response.ok) {
                Alert.alert("Connection Success!", `Backend says: ${data.status}`);
                console.log(`Connection Success: Backend says: ${data.status}`);
            } else {
                Alert.alert("Connection Error!", `Backend responded with status: ${response.status}`);
            }
        } catch (error: any) {
            console.error("Health check failed: ", error);
            Alert.alert("Health Check Failed", `Error: ${error.message}`);
        }
    };

    const sendImageToBackend = async (imagePath: string) => {
        try {
            const base64Image = await RNFS.readFile(imagePath, "base64");
            const backendUrl = `http://${backendIP}:8000/api/detect/`;
            console.log('Sending base64 image to:', backendUrl);

            const response = await fetch(backendUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                   image: base64Image 
                }),
            });
            
            const data = await response.json();
            if (response.ok) {
                console.log('Detection Results:', data);
                setDetectionResults(data.objects);
            } else {
                console.log("Detection Error from backend:", data.error);
            }
        } catch (error) {
            console.error('Error sending image to backend:', error);
        }
    };

    const takePicture = async () => {
        if(camera.current) {
            try {
                const photo = await camera.current.takePhoto({
                    flash: 'off',
                    enableShutterSound: false,
                });
                console.log('Captured photo data:', photo);
                await sendImageToBackend(photo.path);
            } catch (error) {
                console.error("Failed to take picture", error);
            }
        }
    };

    if (!hasPermission) {
        console.log("Camera permission not granted.");
        return <View><Text>Camera permission not granted.</Text></View>;
    } else {
        console.log("Camera permission granted.");
    }

    if (device == null) {
        console.log("No camera device found.")
        return <View><Text>No camera device found.</Text></View>;
    }

  return (
    <View style={styles.container}>
        <Camera 
            ref={camera}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            photo={true}
        />
        {detectionResults.length > 0 && (
            <View style={styles.resultsContainer}>
                {detectionResults.map((obj, index) => (
                    <Text
                        key={index}
                        style={styles.resultText}
                    >{obj.label} ({obj.distance}m) - {Math.round(obj.confidence * 100)}% (ID: {obj.id})</Text>
                ))}
            </View>
        )}
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    controls: {
        position: 'absolute',
        bottom: 20,
        width: '100%',
        alignItems: 'center',
    },
    captureButton: {
        backgroundColor: "#fff",
        borderRadius: 50,
        width: 70,
        height: 70,
        padding: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    testButton: {
        backgroundColor: "#007BFF",
        padding: 15,
        borderRadius: 10,
    },
    buttonText: {
        fontSize: 14,
        color: "#000",
    },
    resultsContainer: {
        position: "absolute",
        top: 50,
        left: 20,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        padding: 10,
        borderRadius: 5,
    },
    resultText: {
        color: "#fff",
        fontSize: 16,
    }
});

export default CameraScreen;