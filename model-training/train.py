"""
train.py — Hackathon MVP Model Training Script
================================================
Usage:
    python train.py [--target TARGET_COLUMN] [--data PATH_TO_CSV]

Arguments:
    --target   Name of the column to predict (default: last column in the CSV)
    --data     Path to the input CSV file (default: ./dataset.csv)

Output:
    Saves the trained model pipeline as ../backend/model.pkl

Requirements:
    pip install scikit-learn pandas joblib
"""

import argparse
import os
import sys
import warnings

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder, OrdinalEncoder

warnings.filterwarnings("ignore")


# ─────────────────────────────────────────────
# 1. CLI Argument Parsing
# ─────────────────────────────────────────────
def parse_args():
    parser = argparse.ArgumentParser(description="Train a RandomForest model on a CSV dataset.")
    parser.add_argument(
        "--target",
        type=str,
        default=None,
        help="Name of the target/label column to predict. Defaults to the last column.",
    )
    parser.add_argument(
        "--data",
        type=str,
        default=os.path.join(os.path.dirname(__file__), "dataset.csv"),
        help="Path to the input CSV dataset. Defaults to ./dataset.csv",
    )
    return parser.parse_args()


# ─────────────────────────────────────────────
# 2. Data Loading & Validation
# ─────────────────────────────────────────────
def load_data(csv_path: str) -> pd.DataFrame:
    if not os.path.exists(csv_path):
        print(f"[ERROR] Dataset not found at: {csv_path}")
        sys.exit(1)

    try:
        df = pd.read_csv(csv_path)
    except Exception as e:
        print(f"[ERROR] Failed to read CSV: {e}")
        sys.exit(1)

    if df.empty or df.shape[1] < 2:
        print("[ERROR] Dataset is empty or has fewer than 2 columns. Cannot train.")
        sys.exit(1)

    print(f"\n[INFO] Loaded dataset: {csv_path}")
    print(f"       Shape        : {df.shape[0]} rows × {df.shape[1]} columns")
    print(f"       Columns      : {list(df.columns)}\n")
    return df


# ─────────────────────────────────────────────
# 3. Drop Junk / High-Cardinality Columns
# ─────────────────────────────────────────────
HIGH_CARDINALITY_THRESHOLD = 0.9  # drop if > 90% values are unique


def drop_junk_columns(df: pd.DataFrame, target: str) -> pd.DataFrame:
    cols_to_drop = []
    n_rows = len(df)

    for col in df.columns:
        if col == target:
            continue

        # Drop columns with only 1 unique value (no info)
        if df[col].nunique(dropna=False) <= 1:
            cols_to_drop.append(col)
            print(f"  [DROP] '{col}' — constant column (no variance)")
            continue

        # Drop high-cardinality string/object columns (likely IDs, names)
        if df[col].dtype == object:
            unique_ratio = df[col].nunique() / n_rows
            if unique_ratio > HIGH_CARDINALITY_THRESHOLD:
                cols_to_drop.append(col)
                print(f"  [DROP] '{col}' — high-cardinality string (ratio={unique_ratio:.2f})")

    if cols_to_drop:
        df = df.drop(columns=cols_to_drop)
        print(f"\n  Dropped {len(cols_to_drop)} junk column(s).")
    else:
        print("  No junk columns detected.")

    return df


# ─────────────────────────────────────────────
# 4. Feature / Target Separation
# ─────────────────────────────────────────────
def split_features_target(df: pd.DataFrame, target: str):
    if target not in df.columns:
        print(f"[ERROR] Target column '{target}' not found in dataset.")
        print(f"        Available columns: {list(df.columns)}")
        sys.exit(1)

    X = df.drop(columns=[target])
    y = df[target]

    print(f"[INFO] Target column : '{target}'")
    print(f"       Class distribution:\n{y.value_counts()}\n")

    return X, y


# ─────────────────────────────────────────────
# 5. Build Preprocessing + Model Pipeline
# ─────────────────────────────────────────────
def build_pipeline(X: pd.DataFrame) -> Pipeline:
    numeric_cols = X.select_dtypes(include=["number"]).columns.tolist()
    categorical_cols = X.select_dtypes(include=["object", "category"]).columns.tolist()

    print(f"[INFO] Numeric features    ({len(numeric_cols)}): {numeric_cols}")
    print(f"       Categorical features ({len(categorical_cols)}): {categorical_cols}\n")

    # Numeric: impute missing values with median
    numeric_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median")),
    ])

    # Categorical: impute with most frequent, then encode ordinally
    categorical_transformer = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)),
    ])

    preprocessor = ColumnTransformer(transformers=[
        ("num", numeric_transformer, numeric_cols),
        ("cat", categorical_transformer, categorical_cols),
    ])

    model = Pipeline(steps=[
        ("preprocessor", preprocessor),
        ("classifier", RandomForestClassifier(
            n_estimators=200,
            max_depth=None,
            min_samples_split=4,
            n_jobs=-1,
            random_state=42,
            class_weight="balanced",
        )),
    ])

    return model


# ─────────────────────────────────────────────
# 6. Train, Evaluate, and Save
# ─────────────────────────────────────────────
def main():
    args = parse_args()

    print("=" * 60)
    print("  Hackathon MVP — Model Training Script")
    print("=" * 60)

    # Load data
    df = load_data(args.data)

    # Resolve target column
    target = args.target if args.target else df.columns[-1]

    # Clean up junk columns
    print("[STEP] Scanning for junk columns to drop...")
    df = drop_junk_columns(df, target)

    # Split features/target
    X, y = split_features_target(df, target)

    # Encode target labels to integers
    le = LabelEncoder()
    y_encoded = le.fit_transform(y.astype(str))
    print(f"[INFO] Classes: {list(le.classes_)}\n")

    # Train / test split (80/20, stratified)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded,
        test_size=0.2,
        random_state=42,
        stratify=y_encoded if len(np.unique(y_encoded)) > 1 else None,
    )
    print(f"[STEP] Train size : {len(X_train)} samples")
    print(f"       Test size  : {len(X_test)} samples\n")

    # Build and train pipeline
    print("[STEP] Building preprocessing + RandomForestClassifier pipeline...")
    pipeline = build_pipeline(X_train)

    print("[STEP] Training model (this may take a moment)...")
    pipeline.fit(X_train, y_train)
    print("       Training complete.\n")

    # Evaluate
    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)

    print("=" * 60)
    print(f"  RESULTS")
    print("=" * 60)
    print(f"  Accuracy : {acc * 100:.2f}%\n")
    print("  Classification Report:")
    print(classification_report(y_test, y_pred, target_names=[str(c) for c in le.classes_]))
    print("  Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))
    print()

    # Feature importances
    try:
        rf_model = pipeline.named_steps["classifier"]
        feature_names = (
            X_train.select_dtypes(include=["number"]).columns.tolist()
            + X_train.select_dtypes(include=["object", "category"]).columns.tolist()
        )
        importances = pd.Series(rf_model.feature_importances_, index=feature_names)
        top_features = importances.nlargest(10)
        print("  Top 10 Feature Importances:")
        for feat, imp in top_features.items():
            bar = "█" * int(imp * 40)
            print(f"    {feat:<30} {imp:.4f}  {bar}")
        print()
    except Exception:
        pass

    # Save model bundle (pipeline + label encoder + feature list)
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
    os.makedirs(backend_dir, exist_ok=True)
    model_path = os.path.join(backend_dir, "model.pkl")

    model_bundle = {
        "pipeline": pipeline,
        "label_encoder": le,
        "feature_columns": list(X.columns),
        "target_column": target,
    }

    joblib.dump(model_bundle, model_path)
    print(f"[SAVE] Model bundle saved to: {model_path}")
    print("=" * 60)
    print("  Training complete!")
    print("=" * 60)


if __name__ == "__main__":
    main()
