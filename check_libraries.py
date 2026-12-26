import torch
import torchvision
import ultralytics
import cv2
import numpy
import pandas
import matplotlib
import sklearn
import skimage
import imagehash
import tqdm
import fastapi
import uvicorn
import PIL
import pydantic

print("===== ENVIRONMENT CHECK =====")

print("PyTorch:", torch.__version__)
print("Torchvision:", torchvision.__version__)
print("YOLO:", ultralytics.__version__)
print("OpenCV:", cv2.__version__)
print("NumPy:", numpy.__version__)
print("Pandas:", pandas.__version__)
print("Scikit-learn:", sklearn.__version__)
print("Scikit-image:", skimage.__version__)
print("FastAPI:", fastapi.__version__)

print("CUDA Available:", torch.cuda.is_available())

print("\nAll library imports successful!")
