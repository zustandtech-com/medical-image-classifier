import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras.applications.vgg16 import VGG16, preprocess_input
from tensorflow.keras.preprocessing import image
import cv2
import os

class PneumoniaDetector:
    def __init__(self, model_path='model/pneumonia_model.h5'):
        self.model_path = model_path
        self.model = None
        self.img_size = 224
        self.load_model()

    def load_model(self):
        try:
            if os.path.exists(self.model_path):
                self.model = keras.models.load_model(self.model_path)
                print("✅ Model loaded")
            else:
                print("⚠️ No model found, using VGG16 base (untrained)")
                self.create_model()
        except Exception as e:
            print("Error loading model:", e)
            self.create_model()

    def create_model(self):
        base_model = VGG16(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
        base_model.trainable = False

        self.model = keras.Sequential([
            base_model,
            keras.layers.GlobalAveragePooling2D(),
            keras.layers.Dense(128, activation='relu'),
            keras.layers.Dropout(0.5),
            keras.layers.Dense(1, activation='sigmoid')
        ])

        self.model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])

    def preprocess(self, img_path):
        img = image.load_img(img_path, target_size=(self.img_size, self.img_size))
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        return preprocess_input(img_array)

    def predict(self, img_path):
        processed = self.preprocess(img_path)
        pred = self.model.predict(processed)[0][0]

        confidence = float(pred) if pred >= 0.5 else float(1 - pred)
        label = "PNEUMONIA" if pred >= 0.5 else "NORMAL"

        gradcam_path = self.generate_gradcam(img_path, processed)

        return {
            "diagnosis": label,
            "confidence": confidence * 100,
            "probability": float(pred),
            "grad_cam_path": gradcam_path
        }

    def generate_gradcam(self, img_path, processed_img):
        try:
            last_conv_layer = self.model.layers[0].get_layer("block5_conv3")

            grad_model = tf.keras.models.Model(
                inputs=self.model.input,
                outputs=[last_conv_layer.output, self.model.output]
            )

            with tf.GradientTape() as tape:
                conv_outputs, predictions = grad_model(processed_img)
                loss = predictions[:, 0]

            grads = tape.gradient(loss, conv_outputs)
            pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

            conv_outputs = conv_outputs[0]
            heatmap = tf.reduce_mean(pooled_grads * conv_outputs, axis=-1)

            heatmap = np.maximum(heatmap, 0) / (np.max(heatmap) + 1e-10)

            img = cv2.imread(img_path)
            img = cv2.resize(img, (224, 224))

            heatmap = cv2.resize(heatmap, (img.shape[1], img.shape[0]))
            heatmap = np.uint8(255 * heatmap)
            heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)

            superimposed = cv2.addWeighted(img, 0.6, heatmap, 0.4, 0)

            out_path = f"uploads/gradcam_{os.path.basename(img_path)}"
            cv2.imwrite(out_path, superimposed)

            return out_path

        except Exception as e:
            print("GradCAM error:", e)
            return None


# Singleton
detector = PneumoniaDetector()