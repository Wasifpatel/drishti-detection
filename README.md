# Drishti - Vision for the Blind

Drishti is an AI-powered mobile application designed to assist visually impaired individuals by providing real-time auditory feedback about their surroundings. Using a smartphone's camera, the application detects objects, estimates their distance and direction, and describes the scene, acting as a virtual pair of eyes.

## Features

- **Real-time Object Detection:** Identifies common objects and obstacles in the user's path.
- **Distance & Direction Estimation:** Provides auditory cues about how far away an object is and its property (left, center, right).
- **Intelligent Voice Feedback:** A smart notification system announces the most important objects, preventing repetitive and overwhelming alerts.
- **Automatic Operation:** The app works hands-free, continuously scanning the environment without requiring user input.
- **Cross-Platform:** Built with React Native to run on both Android and iOS.

## Tech Stack

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Mobile App** | [React Native](https://reactnative.dev/) | Cross-platform mobile application framework. |
| | [React Native Vision Camera](https://react-native-vision-camera.com/) | High-performance camera module. |
| | [React Native TTS](https://github.com/ak1394/react-native-tts) | Text-to-Speech for voice feedback. |
| **Backend** | [Django](https://www.djangoproject.com/) & [Django REST Framework](https://www.django-rest-framework.org/) | Robust backend and REST API development. |
| **AI / ML** | [YOLOv8](https://github.com/ultralytics/ultralytics) | State-of-the-art real-time object detection. |
| | [Hugging Face Transformers](https://huggingface.co/docs/transformers/index) | For advanced image captioning (upcoming). |
| **Containerization** | [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/) | Consistent development and deployment environment. |

---

## Getting Started

Follow these instructions to get the Drishti project up and running on your local machine for development and testing.

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v20 or later)
- [pnpm](https://pnpm.io/installation) (or npm/yarn)
- [Python](https://www.python.org/downloads/) (64-bit, v3.11 or later)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- A configured Android Emulator or a physical Android device with USB debugging enabled.
- `ipconfig` or similar tool to find your local IP address.

### Installation & Setup

#### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd drishti-detection
```

#### 2. Backend Setup (`drishti-backend`)

The backend runs inside a Docker container, ensuring a consistent environment.

```bash
# Navigate to the backend directory
cd drishti_backend

# Start the backend service using Docker Compose
# This will build the Docker image and start the Django server
docker compose up --build
```
The backend will be running at `http://localhost:8000`.

#### 3. Frontend Setup (`drishti_app`)

The frontend is a React Native application.

```bash
# Open a new terminal window
# Navigate to the frontend project directory
cd drishti_app

# Install dependencies
# Choose one of the following:
# pnpm install (recommended)
# npm install
# yarn install
pnpm install
```

**Important:** Before running the app, you need to configure it to connect to the backend.

1.  **Find your Host IP Address:** Open a terminal and run `ipconfig` (Windows) or `ifconfig` (macOS/Linux). Find the IPv4 address for your active network connection (e.g., `192.168.1.10`).

2.  **Update Frontend Code:** Open `drishti-app/src/features/camera/CameraScreen.tsx` and update the `backendIP` constant with your host IP address:
    ```typescript
    const backendIP = "YOUR_HOST_IP_ADDRESS"; // e.g., "192.168.1.10"
    ```

### Running the Application

1.  **Start the Backend:** Ensure your backend is running via `docker compose up`.
2.  **Start the Metro Bundler:**
    ```bash
    # In the drishti_app/ directory
    pnpx react-native start
    ```
3.  **Run the Android App:**
    Open a new terminal.
    ```bash
    # In the drishti_app/ directory
    pnpx react-native run-android
    ```

The app will launch on your Android emulator or device and automatically start detecting objects and providing voice feedback.

---

## Testing

### Backend API

You can test the backend endpoints using a tool like [Postman](https://www.postman.com/).

- **Health Check:**
  - **Method:** `GET`
  - **URL:** `http://localhost:8000/api/health/`

- **Object Detection:**
  - **Method:** `POST`
  - **URL:** `http://localhost:8000/api/detect/`
  - **Body:** `JSON`
    ```json
    {
      "image": "YOUR_BASE64_ENCODED_IMAGE_STRING"
    }
    ```

### Frontend

The frontend can be tested directly on the device/emulator. The console logs in the Metro bundler terminal will provide detailed information about the detection results.
