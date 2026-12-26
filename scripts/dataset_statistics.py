import pandas as pd
from pathlib import Path

# Project directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Dataset directories
RAW_PATH = PROJECT_ROOT / "dataset" / "raw" / "all_images"
DUPLICATE_PATH = PROJECT_ROOT / "dataset" / "duplicates"

# Supported formats
EXTENSIONS = (".jpg", ".jpeg", ".png", ".bmp", ".webp")


# Count images
original_images = [
    f for f in RAW_PATH.iterdir()
    if f.is_file() and f.suffix.lower() in EXTENSIONS
]

duplicate_images = [
    f for f in DUPLICATE_PATH.iterdir()
    if f.is_file() and f.suffix.lower() in EXTENSIONS
]

original_count = len(original_images)
duplicate_count = len(duplicate_images)

unique_count = original_count

# Display statistics
print("\n===== UPDATED DATASET STATISTICS =====")

print("Remaining Images:", original_count)
print("Moved Duplicate Images:", duplicate_count)
print("Unique Images:", unique_count)

print("\n======================================")