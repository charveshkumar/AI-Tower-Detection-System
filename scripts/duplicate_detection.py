import cv2
import imagehash
import pandas as pd

from pathlib import Path
from PIL import Image


# =====================================
# 1. PROJECT CONFIGURATION
# =====================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

DATASET_PATH = PROJECT_ROOT / "dataset" / "raw" / "all_images"

OUTPUT_CSV = PROJECT_ROOT / "duplicate_detection_report.csv"

IMAGE_EXTENSIONS = (
    ".jpg", ".jpeg", ".png", ".bmp", ".webp"
)

# Similarity threshold
# Lower hash distance means greater similarity.
HASH_THRESHOLD = 5


# =====================================
# 2. LOAD IMAGE HASHES
# =====================================

image_hashes = {}

print("\n===== DUPLICATE IMAGE DETECTION =====\n")

for image_path in sorted(DATASET_PATH.iterdir()):

    if not image_path.is_file():
        continue

    if image_path.suffix.lower() not in IMAGE_EXTENSIONS:
        continue

    try:

        image = Image.open(image_path).convert("RGB")

        image_hash = imagehash.phash(image)

        image_hashes[image_path.name] = image_hash

    except Exception as error:

        print(f"Error processing {image_path.name}: {error}")


# =====================================
# 3. COMPARE IMAGE HASHES
# =====================================

duplicates = []

filenames = list(image_hashes.keys())

for i in range(len(filenames)):

    for j in range(i + 1, len(filenames)):

        image1 = filenames[i]
        image2 = filenames[j]

        hash1 = image_hashes[image1]
        hash2 = image_hashes[image2]

        distance = hash1 - hash2

        if distance <= HASH_THRESHOLD:

            duplicates.append({

                "Image_1": image1,

                "Image_2": image2,

                "Hash_Distance": distance,

                "Status": "Potential Duplicate"

            })


# =====================================
# 4. GENERATE REPORT
# =====================================

df = pd.DataFrame(
    duplicates,
    columns=[
        "Image_1",
        "Image_2",
        "Hash_Distance",
        "Status"
    ]
)

df.to_csv(OUTPUT_CSV, index=False)


# =====================================
# 5. DISPLAY RESULTS
# =====================================

print("Total Images Hashed:", len(image_hashes))

print("Potential Duplicate Pairs:", len(duplicates))

print("\nDuplicate Report:")

if duplicates:
    print(df.to_string(index=False))
else:
    print("No potential duplicates found.")

print("\nReport saved at:")

print(OUTPUT_CSV)

print("\n===== COMPLETED =====")