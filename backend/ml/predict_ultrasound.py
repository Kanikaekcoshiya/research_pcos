"""
Ultrasound Image Prediction Script

Loads the trained MobileNetV2-based ultrasound classifier and returns the PCOS
probability for a provided image path. The script is designed to be called from
the Node.js backend and communicates via stdout JSON.
"""

import json
import sys
from pathlib import Path

import numpy as np
import tensorflow as tf

# Default constants
SCRIPT_DIR = Path(__file__).parent
DEFAULT_MODEL_PATH = SCRIPT_DIR / "models" / "ultrasound_mobilenet" / "mobilenetv2.h5"


IMAGE_SIZE = (224, 224)
CLASS_NAMES = ["normal", "pcos"]

_MODEL = None


def load_model(model_path=None):
    """
    Lazily load the trained Keras model. Accepts either a SavedModel directory
    or a single .h5/.keras file path. Falls back to DEFAULT_MODEL_PATH.
    """
    global _MODEL

    if _MODEL is not None:
        return _MODEL

    resolved_path = Path(model_path) if model_path else DEFAULT_MODEL_PATH

    if not resolved_path.exists():
        error = {
            "error": (
                f"Ultrasound model not found at {resolved_path}. "
                "Place your exported MobileNetV2 model inside "
                "backend/ml/models/ultrasound_mobilenet/"
            )
        }
        print(json.dumps(error))
        sys.exit(1)

    try:
        _MODEL = tf.keras.models.load_model(resolved_path)
    except Exception as exc:
        error = {"error": f"Failed to load ultrasound model: {exc}"}
        print(json.dumps(error))
        sys.exit(1)

    return _MODEL


def preprocess_image(image_path):
    """Load and preprocess an image into a normalized tensor."""
    img = tf.keras.utils.load_img(image_path, target_size=IMAGE_SIZE)
    arr = tf.keras.utils.img_to_array(img)
    arr = arr / 255.0
    return np.expand_dims(arr, axis=0)


def predict(image_path, model_path=None):
    """Run inference on the provided image file."""
    model = load_model(model_path)
    input_tensor = preprocess_image(image_path)

    prediction = model.predict(input_tensor, verbose=0)
    # Support both binary logits (1 unit) and softmax (2 units)
    if prediction.shape[-1] == 1:
        pcos_prob = float(prediction[0][0])
    else:
        pcos_prob = float(prediction[0][1])

    pcos_prob = max(0.0, min(1.0, pcos_prob))
    score = int(round(pcos_prob * 100))

    if score < 30:
        risk_level = "Low"
    elif score < 60:
        risk_level = "Moderate"
    else:
        risk_level = "High"

    predicted_class = CLASS_NAMES[1 if pcos_prob >= 0.5 else 0]

    return {
        "success": True,
        "probability": round(pcos_prob, 4),
        "score": score,
        "riskLevel": risk_level,
        "predictedClass": predicted_class,
    }


def main():
    if len(sys.argv) < 2:
        error = {
            "error": "Missing image path argument",
            "usage": "python predict_ultrasound.py path/to/image [path/to/model]",
        }
        print(json.dumps(error))
        sys.exit(1)

    image_path = Path(sys.argv[1])
    if not image_path.exists():
        error = {"error": f"Image file not found: {image_path}"}
        print(json.dumps(error))
        sys.exit(1)

    model_path = sys.argv[2] if len(sys.argv) > 2 else None

    try:
        result = predict(str(image_path), model_path)
        print(json.dumps(result))
    except Exception as exc:
        error = {"error": f"Ultrasound prediction failed: {exc}"}
        print(json.dumps(error))
        sys.exit(1)


if __name__ == "__main__":
    main()


