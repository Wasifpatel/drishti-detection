import base64
import cv2
import numpy as np
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view

from .tracker import ObjectTracker
from .yolo_loader import model

tracker = ObjectTracker()

# Create your views here.
@api_view(["GET"])
def health_check(request):
    return Response({ "status": "ok" }, status=status.HTTP_200_OK)

@api_view(["POST"])
def detect_objects(request):
    if "image" not in request.data:
        return Response({ "error": "No 'image' key found in request data." }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        image_base64_string = request.data["image"]
        image_data = base64.b64decode(image_base64_string)

        np_arr = np.frombuffer(image_data, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if img is None:
            return Response({ "error": "Could not decode base64 image." }, status=status.HTTP_400_BAD_REQUEST)
        
        results = model(img)

        detections = []
        for r in results:
            for box in r.boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                confidence = float(box.conf[0])
                class_id = int(box.cls[0])
                label = model.names[class_id]

                object_height_pixels = y2 - y1
                estimated_distance = round(300.0 / (object_height_pixels + 1), 2)

                detections.append({
                    "label": label,
                    "confidence": confidence,
                    "box": [x1, y1, x2, y2],
                    "distance": estimated_distance
                })

        tracker_detections = tracker.update(detections)

        return Response({ "objects": tracker_detections }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({ "error": str(e) }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)