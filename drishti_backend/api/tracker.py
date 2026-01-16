import math

class ObjectTracker:
    def __init__(self):
        self.next_object_id = 0
        self.tracked_objects = {}

    def _calculate_centroid(self, box):
        x1, y1, x2, y2 = box
        return ((x1 + x2) / 2, (y1 + y2) / 2)
    
    def update(self, detected_objects):
        updated_objects = []

        if not detected_objects:
            self.tracked_objects = {}
            return []
        
        new_centroids = {i: self._calculate_centroid(obj["box"]) for i, obj in enumerate(detected_objects)}

        matched_indices = set()
        for obj_id, tracked_obj in list(self.tracked_objects.items()):
            best_match_dist = float("inf")
            best_match_idx = -1

            for i, centroid in new_centroids.items():
                if i in matched_indices:
                    continue

                dist = math.hypot(tracked_obj["centroid"][0] - centroid[0], tracked_obj["centroid"][1] - centroid[1])

                if dist < 50:
                    if dist < best_match_dist:
                        best_match_dist = dist
                        best_match_idx = i
            
            if best_match_idx != -1:
                detected_objects[best_match_idx]["id"] = obj_id

                self.tracked_objects[obj_id]["centroid"] = new_centroids[best_match_idx]

                updated_objects.append(detected_objects[best_match_idx])
                matched_indices.add(best_match_idx)
            else:
                del self.tracked_objects[obj_id]
        
        for i, obj in enumerate(detected_objects):
            if i not in matched_indices:
                obj["id"] = self.next_object_id
                self.tracked_objects[self.next_object_id] = {
                    "centroid": new_centroids[i],
                    "box": obj["box"]
                }
                updated_objects.append(obj)
                self.next_object_id += 1

        return updated_objects