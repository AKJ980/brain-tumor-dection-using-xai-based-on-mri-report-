import streamlit as st
import tensorflow as tf
import numpy as np
import cv2
import matplotlib.pyplot as plt
from lime import lime_image
from skimage.segmentation import mark_boundaries
import skimage.segmentation
import shap
from tensorflow.keras.models import Model

# ----------------------------
# CONFIG
# ----------------------------
IMAGE_SIZE = 128
LABELS = ['glioma', 'meningioma', 'pituitary', 'no_tumor']
MODEL_PATH = r"E:\final year project all files\fine_tuned_model.h5"

# ----------------------------
# LOAD MODEL (Fully fixed)
# ----------------------------
@st.cache_resource
def load_trained_model():
    """Load model and recursively build all nested submodels."""
    try:
        model = tf.keras.models.load_model(MODEL_PATH)
        st.success("✅ Fine-tuned model loaded successfully!")

        dummy_input = tf.zeros((1, IMAGE_SIZE, IMAGE_SIZE, 3))
        _ = model(dummy_input, training=False)
        st.info("✅ Model graph successfully initialized.")

        def recursive_build(m, input_tensor):
            """Recursively call nested models so all subgraphs are defined."""
            for layer in m.layers:
                if isinstance(layer, tf.keras.Model):
                    try:
                        _ = layer(input_tensor, training=False)
                        st.info(f"✅ Submodel '{layer.name}' successfully called.")
                        recursive_build(layer, input_tensor)
                    except Exception as e:
                        st.warning(f"⚠️ Could not call submodel '{layer.name}': {e}")

        recursive_build(model, dummy_input)
        return model
    except Exception as e:
        st.error(f"❌ Error loading model: {e}")
        return None

# Load once
model = load_trained_model()
st.write("TensorFlow version:", tf.__version__)

# ----------------------------
# MODEL SUMMARY DEBUG
# ----------------------------
if model is not None:
    with st.expander("🧩 Model Summary (Debug)"):
        for layer in model.layers:
            try:
                st.write(f"{layer.name} — {layer.output_shape}")
            except:
                st.write(f"{layer.name}")

# ----------------------------
# FIND LAST CONV LAYER
# ----------------------------
def find_last_conv_layer(model):
    """Find last Conv layer (supports nested submodels)."""
    conv_layer = None
    for layer in reversed(model.layers):
        if isinstance(layer, (tf.keras.layers.Conv2D, tf.keras.layers.SeparableConv2D, tf.keras.layers.Conv3D)):
            conv_layer = layer.name
            break
        if isinstance(layer, tf.keras.Model):
            inner = find_last_conv_layer(layer)
            if inner:
                conv_layer = f"{layer.name}/{inner}"
                break
    return conv_layer

# ----------------------------
# LIME FUNCTION
# ----------------------------
def run_prediction_lime_single(model, img_array, image_size, labels, show_lime=False):
    img_resized = cv2.resize(img_array, (image_size, image_size))
    img_resized = img_resized / 255.0
    test_img = np.expand_dims(img_resized, axis=0)

    prediction = model.predict(test_img, verbose=0)
    predicted_class = np.argmax(prediction[0])
    predicted_label = labels[predicted_class]
    confidence = prediction[0][predicted_class]

    if show_lime:
        def lime_predict(images):
            return model.predict(images, verbose=0)

        explainer = lime_image.LimeImageExplainer()
        explanation = explainer.explain_instance(
            img_resized,
            lime_predict,
            top_labels=1,
            hide_color=0,
            num_samples=1000,
            segmentation_fn=lambda x: skimage.segmentation.slic(x, n_segments=100, compactness=10)
        )
        temp, mask = explanation.get_image_and_mask(
            label=predicted_class,
            positive_only=True,
            num_features=8,
            hide_rest=False
        )

        fig, ax = plt.subplots(1, 3, figsize=(15, 5))
        ax[0].imshow(img_resized)
        ax[0].set_title(f"Input Image\nPrediction: {predicted_label}\nConfidence: {confidence:.3f}")
        ax[0].axis('off')

        ax[1].bar(labels, prediction[0])
        ax[1].set_title('Prediction Probabilities')
        ax[1].set_xticklabels(labels, rotation=45)

        ax[2].imshow(mark_boundaries(temp, mask))
        ax[2].set_title('LIME: Model Focus')
        ax[2].axis('off')

        st.pyplot(fig)

    return predicted_label, confidence

# ----------------------------
# GRAD-CAM FUNCTIONS
# ----------------------------
def get_gradcam_heatmap(model, img_array, layer_name):
    """Compute Grad-CAM heatmap (robust for nested models)."""
    img_resized = cv2.resize(img_array, (IMAGE_SIZE, IMAGE_SIZE))
    img_input = np.expand_dims(img_resized / 255.0, axis=0).astype(np.float32)

    # Ensure model & submodels are built
    try:
        _ = model(img_input, training=False)
    except:
        st.warning("⚠️ Rebuilding model graph...")
        model.build((None, IMAGE_SIZE, IMAGE_SIZE, 3))
        _ = model(img_input, training=False)

    for layer in model.layers:
        if isinstance(layer, tf.keras.Model):
            try:
                _ = layer(img_input, training=False)
            except:
                continue

    # Find the layer
    try:
        target_layer = model.get_layer(layer_name)
    except:
        target_layer = None
        for lyr in model.layers:
            if isinstance(lyr, tf.keras.Model):
                try:
                    target_layer = lyr.get_layer(layer_name)
                    break
                except:
                    continue

    if target_layer is None:
        raise ValueError(f"Layer {layer_name} not found in model.")

    try:
        grad_model = Model(inputs=model.inputs, outputs=[target_layer.output, model.output])
    except Exception as e:
        st.error(f"Grad model creation failed again: {e}")
        return None

    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(img_input)
        pred_index = tf.argmax(predictions[0])
        loss = predictions[:, pred_index]

    grads = tape.gradient(loss, conv_outputs)
    if grads is None:
        st.error("❌ Gradient computation failed.")
        return None

    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
    conv_outputs = conv_outputs[0]
    cam = tf.reduce_sum(tf.multiply(pooled_grads, conv_outputs), axis=-1)

    heatmap = np.maximum(cam, 0)
    heatmap /= (np.max(heatmap) + 1e-8)
    return heatmap

def display_gradcam(image, heatmap, alpha=0.4):
    heatmap = cv2.resize(heatmap, (image.shape[1], image.shape[0]))
    heatmap = np.uint8(255 * heatmap)
    heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    superimposed_img = cv2.addWeighted(heatmap, alpha, image, 1 - alpha, 0)
    return superimposed_img

# ----------------------------
# SHAP FUNCTION
# ----------------------------
def shap_explanation(model, img_array, labels):
    st.write("⚙️ Generating SHAP Explanation (this may take a few seconds)...")

    img_array = cv2.resize(img_array, (IMAGE_SIZE, IMAGE_SIZE))
    img_disp = np.clip(img_array / 255.0, 0, 1).astype(np.float32)
    background = np.random.rand(10, IMAGE_SIZE, IMAGE_SIZE, 3).astype(np.float32)

    explainer = shap.GradientExplainer(model, background)
    shap_values = explainer.shap_values(np.expand_dims(img_disp, axis=0))

    preds = model.predict(np.expand_dims(img_disp, axis=0))
    predicted_class = np.argmax(preds[0])
    if isinstance(shap_values, list):
        shap_map = shap_values[predicted_class]
    else:
        shap_map = shap_values

    shap_map = np.mean(shap_map[0], axis=-1)
    shap_map = np.maximum(shap_map, 0)
    shap_map /= np.max(shap_map)
    shap_map = cv2.resize(shap_map, (img_disp.shape[1], img_disp.shape[0]))
    shap_colored = cv2.applyColorMap(np.uint8(255 * shap_map), cv2.COLORMAP_JET)
    overlay = cv2.addWeighted(np.uint8(img_disp * 255), 0.6, shap_colored, 0.4, 0)

    st.subheader("🧩 SHAP Explanation")
    col1, col2 = st.columns(2)
    with col1:
        st.image(img_disp, caption="🧠 Input MRI Image", use_container_width=True)
    with col2:
        st.image(overlay, caption="🔍 SHAP Heatmap Overlay", use_container_width=True)

# ----------------------------
# STREAMLIT UI
# ----------------------------
st.title("🧠 Brain Tumor Classification using Explainable AI (LIME | SHAP | Grad-CAM)")
st.write("Upload an MRI brain scan to predict tumor type and visualize model explanations.")

uploaded_file = st.file_uploader("📤 Upload MRI Image", type=["jpg", "jpeg", "png"])

if uploaded_file is not None:
    file_bytes = np.asarray(bytearray(uploaded_file.read()), dtype=np.uint8)
    image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    st.image(image, caption="Uploaded MRI Image", use_container_width=True)

    explain_type = st.radio("🔍 Choose Explanation Method", ("LIME", "SHAP", "Grad-CAM"))

    if model is not None:
        st.write("🧩 Running Prediction...")
        predicted_label, confidence = run_prediction_lime_single(
            model, image, IMAGE_SIZE, LABELS, show_lime=(explain_type == "LIME")
        )

        st.subheader("📊 Prediction Result")
        st.markdown(f"**Predicted Tumor Type:** `{predicted_label}`")
        st.markdown(f"**Confidence:** `{confidence * 100:.2f}%`")

        if predicted_label == "no_tumor":
            st.success("✅ No Tumor Detected")
        else:
            st.error(f"⚠️ Tumor Detected: {predicted_label}")

        # ---- EXPLANATION SECTION ----
        if explain_type == "SHAP":
            shap_explanation(model, image, LABELS)

        elif explain_type == "Grad-CAM":
            st.subheader("🔥 Grad-CAM Visualization")
            last_conv = find_last_conv_layer(model)

            if last_conv is None:
                st.warning("⚠️ This model has no convolutional layers, so Grad-CAM cannot be generated.")
            else:
                st.caption(f"Using last conv layer: `{last_conv}`")
                try:
                    heatmap = get_gradcam_heatmap(model, image, layer_name=last_conv)
                    if heatmap is not None:
                        gradcam_result = display_gradcam(image, heatmap)
                        st.image(gradcam_result, caption="Grad-CAM Result", use_container_width=True)
                    else:
                        st.warning("⚠️ Grad-CAM could not be generated due to missing gradients.")
                except Exception as e:
                    st.error(f"❌ Grad-CAM generation failed: {e}")
