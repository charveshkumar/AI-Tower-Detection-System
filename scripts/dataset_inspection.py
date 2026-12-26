import os
from pathlib import Path
import cv2
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parent.parent
dataset_path = PROJECT_ROOT / "dataset" / "raw" / "all_images"
output_csv = PROJECT_ROOT / "dataset_inspection_report.csv"

extensions = (".jpg", ".jpeg", ".png", ".bmp", ".webp")

dataset_info = []
corrupted_images = []

for filename in os.listdir(dataset_path):
    if filename.lower().endswith(extensions):
        image_path = dataset_path / filename
        image = cv2.imread(str(image_path))

        if image is None:
            corrupted_images.append(filename)
            continue

        height, width = image.shape[:2]
        channels = image.shape[2] if image.ndim == 3 else 1

        dataset_info.append({
            "Filename": filename,
            "Width": width,
            "Height": height,
            "Channels": channels,
            "Size_KB": round(os.path.getsize(image_path) / 1024, 2),
        })

df = pd.DataFrame(dataset_info)

print("\n===== DATASET INSPECTION =====")
print("Total Valid Images:", len(df))
print("Corrupted Images:", len(corrupted_images))

if not df.empty:
    print("\nImage Dimensions:")
    print(df[["Width", "Height"]].describe())

print("\nCorrupted Files:")
print(corrupted_images)

output_csv.parent.mkdir(parents=True, exist_ok=True)
df.to_csv(output_csv, index=False)

print(f"\nDataset inspection completed! Saved to: {output_csv}")