import cv2
import pandas as pd

from pathlib import Path


# =====================================
# 1. PROJECT CONFIGURATION
# =====================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

DATASET_PATH = PROJECT_ROOT / "dataset" / "raw" / "all_images"

OUTPUT_CSV = PROJECT_ROOT / "image_quality_report.csv"

EXTENSIONS = (".jpg", ".jpeg", ".png", ".bmp", ".webp")


# =====================================
# 2. QUALITY THRESHOLDS
# =====================================

BLUR_THRESHOLD = 100

BRIGHT_THRESHOLD = 245

DARK_THRESHOLD = 20

BRIGHT_PIXEL_LIMIT = 0.30

DARK_PIXEL_LIMIT = 0.30


# =====================================
# 3. IMAGE QUALITY ANALYSIS
# =====================================

results = []

for image_path in sorted(DATASET_PATH.iterdir()):

    if not image_path.is_file():
        continue

    if image_path.suffix.lower() not in EXTENSIONS:
        continue

    image = cv2.imread(str(image_path))

    if image is None:
        continue

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    # Blur detection
    blur_score = cv2.Laplacian(
        gray,
        cv2.CV_64F
    ).var()

    # Bright pixel percentage
    bright_percentage = (
        (gray >= BRIGHT_THRESHOLD).mean() * 100
    )

    # Dark pixel percentage
    dark_percentage = (
        (gray <= DARK_THRESHOLD).mean() * 100
    )

    # Quality classification
    issues = []

    if blur_score < BLUR_THRESHOLD:
        issues.append("Blurred")

    if bright_percentage > BRIGHT_PIXEL_LIMIT * 100:
        issues.append("Overexposed")

    if dark_percentage > DARK_PIXEL_LIMIT * 100:
        issues.append("Underexposed")

    if issues:
        status = "Review"
        reason = ", ".join(issues)
    else:
        status = "Accepted"
        reason = "No threshold violations"

    results.append({

        "Filename": image_path.name,

        "Blur_Score": round(blur_score, 2),

        "Bright_Pixel_Percentage": round(
            bright_percentage, 2
        ),

        "Dark_Pixel_Percentage": round(
            dark_percentage, 2
        ),

        "Status": status,

        "Reason": reason

    })


# =====================================
# 4. GENERATE CSV REPORT
# =====================================

df = pd.DataFrame(results)

df.to_csv(
    OUTPUT_CSV,
    index=False
)


# =====================================
# 5. DISPLAY SUMMARY
# =====================================

print("\n===== IMAGE QUALITY REPORT =====")

print("Total Images Analysed:", len(df))

if not df.empty:

    print("\nImage Status:")

    print(df["Status"].value_counts())

    print("\nImages Requiring Review:")

    print(
        df[df["Status"] == "Review"][
            ["Filename", "Blur_Score", "Reason"]
        ].to_string(index=False)
    )

print("\nReport saved at:")

print(OUTPUT_CSV)

print("\n===== COMPLETED =====")