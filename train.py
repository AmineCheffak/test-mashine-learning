import pandas as pd
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)


# =====================================
# 1. LOAD DATASET
# =====================================

df = pd.read_csv(
    "dataset/spam_messages_dataset.csv",
    encoding="utf-8-sig"
)


# =====================================
# 2. CLEAN DATASET
# =====================================

# Remove unnecessary columns
df = df.loc[:, ~df.columns.str.contains("^Unnamed", case=False)]

# Rename columns
df = df.rename(columns={
    "v1": "label",
    "v2": "message"
})

# Remove missing values
df = df.dropna(subset=["message", "label"])

# Remove duplicate messages
df = df.drop_duplicates(subset=["message"])

# Prepare features and labels
X = df["message"].astype(str)
y = df["label"].astype(str).str.strip().str.lower()


print("\n========== DATASET INFORMATION ==========")

print("\nDataset Preview:")
print(df.head())

print("\nDataset Distribution:")
print(y.value_counts())

print("\nTotal Messages:", len(df))


# =====================================
# 3. SPLIT DATASET
# =====================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\n========== DATA SPLIT ==========")

print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))


# =====================================
# 4. CREATE MACHINE LEARNING MODEL
# =====================================

model = Pipeline([

    (
        "tfidf",
        TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2)
        )
    ),

    (
        "classifier",
        MultinomialNB(alpha=0.5)
    )

])


# =====================================
# 5. TRAIN MODEL
# =====================================

print("\n========== TRAINING ==========")

model.fit(X_train, y_train)

print("Model training completed!")


# =====================================
# 6. MAKE PREDICTIONS
# =====================================

predictions = model.predict(X_test)


# =====================================
# 7. EVALUATE MODEL
# =====================================

print("\n========== MODEL EVALUATION ==========")

accuracy = accuracy_score(y_test, predictions)

print("\nAccuracy:", round(accuracy * 100, 2), "%")

print("\nClassification Report:")

print(
    classification_report(
        y_test,
        predictions,
        target_names=["ham", "spam"]
    )
)

print("\nConfusion Matrix:")

print(confusion_matrix(y_test, predictions))


# =====================================
# 8. SAVE TRAINED MODEL
# =====================================

os.makedirs("models", exist_ok=True)

joblib.dump(
    model,
    "backend/models/spam_detector.joblib"
)

print("\n========== MODEL SAVED ==========")

print("Saved at: models/spam_detector.joblib")

print("\nTraining process finished successfully!")