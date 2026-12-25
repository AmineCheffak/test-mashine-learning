# Spam Detection System

A machine-learning web application that classifies text messages as **Spam** or **Ham (not spam)**. The project combines a Python/scikit-learn model, a FastAPI REST API, and a React + TypeScript frontend. Docker Compose is used to run the application as a set of containers.

## Features

- Classifies a message as `spam` or `ham`.
- Returns a prediction confidence score.
- Exposes a REST API built with FastAPI.
- Provides an interactive React interface.
- Uses TF-IDF to transform text into numerical features.
- Uses Multinomial Naive Bayes for text classification.
- Supports containerized deployment with Docker Compose.

## Tech Stack

| Area | Technologies |
|---|---|
| Machine Learning | Python, pandas, scikit-learn |
| Text Vectorization | TF-IDF |
| Classification Algorithm | Multinomial Naive Bayes |
| Model Persistence | Joblib |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Web Server / Reverse Proxy | Nginx |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
.
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── models/
│       └── spam_detector.joblib
├── dataset/
│   └── spam_messages_dataset.csv
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── train.py
├── docker-compose.yml
└── README.md
```

## Getting Started with Docker

### Prerequisites

Install the following tools:

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/)

Check that they are available:

```bash
docker --version
docker compose version
```

### 1. Clone the repository

```bash
git clone https://github.com/AmineCheffak/test-mashine-learning.git
cd test-mashine-learning
```

### 2. Build and start the application

```bash
docker compose up --build -d
```

This command builds the frontend and backend images, then starts both services in the background.

### 3. Check the containers

```bash
docker compose ps
```

Follow the logs:

```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### 4. Open the application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API documentation (Swagger UI) | http://localhost:8000/docs |

Enter a message in the frontend and submit it to see whether the model classifies it as spam or ham.

### 5. Stop the application

```bash
docker compose down
```

To stop the containers and remove their associated Compose network, use the command above. It does not delete the project files or the trained model.

## Machine Learning Methodology

This project uses **Supervised Learning**, specifically **Text Classification**. The model learns from labeled examples, where each message is assigned one of two classes: `spam` or `ham`.

### 1. Dataset

The training script reads the CSV file:

`dataset/spam_messages_dataset.csv`

The dataset contains text messages and their labels. The script maps the columns `v1` and `v2` to `label` and `message`, respectively.

### 2. Data preprocessing

The training script:

- Removes unnecessary unnamed columns.
- Removes rows with missing messages or labels.
- Removes duplicate messages.
- Normalizes labels by trimming whitespace and converting them to lowercase.

### 3. Train/test split

The dataset is divided into:

- **80% training data** — used to train the model.
- **20% testing data** — used to evaluate the model on unseen examples.

The split uses `random_state=42` for reproducibility and `stratify=y` to preserve the class distribution across both sets.

### 4. Text vectorization with TF-IDF

Machine-learning algorithms need numerical input. The project uses `TfidfVectorizer` to convert message text into numerical features.

The configured options are:

- `lowercase=True`: converts text to lowercase.
- `stop_words="english"`: removes common English stop words.
- `ngram_range=(1, 2)`: considers individual words (unigrams) and pairs of consecutive words (bigrams).

### 5. Classification with Multinomial Naive Bayes

The classifier is `MultinomialNB(alpha=0.5)`. It is a probabilistic algorithm commonly used for text classification.

The TF-IDF vectorizer and classifier are combined into a scikit-learn `Pipeline`, so the same preprocessing is applied during both training and prediction.

### 6. Model evaluation

The script evaluates predictions on the test set using:

- **Accuracy** — the proportion of correct predictions.
- **Precision** — how many messages predicted as a class actually belong to that class.
- **Recall** — how many messages belonging to a class were correctly identified.
- **F1-score** — the harmonic mean of precision and recall.
- **Confusion matrix** — a summary of correct and incorrect predictions by class.

The actual evaluation values are printed when `train.py` runs; no performance score is assumed in this README.

### 7. Save the trained model

The trained pipeline is saved with Joblib to:

`backend/models/spam_detector.joblib`

The FastAPI backend loads this file when it starts. Because the saved pipeline includes both TF-IDF and the classifier, the API can accept raw text messages directly.

## Machine Learning Workflow

```mermaid
flowchart TD
    A[CSV Dataset] --> B[Data Cleaning]
    B --> C[Train / Test Split]
    C --> D[TF-IDF Vectorization]
    D --> E[Multinomial Naive Bayes]
    E --> F[Model Evaluation]
    E --> G[Save Pipeline with Joblib]
    G --> H[FastAPI loads trained model]
    H --> I[Predict Spam or Ham]
```

## Application Architecture

```mermaid
flowchart LR
    U[User] --> FE[React Frontend]
    FE -->|HTTP request| N[Nginx]
    N -->|Serve frontend| FE
    N -->|/api requests| API[FastAPI Backend]
    API --> M[Trained ML Pipeline]
    M --> API
    API -->|Prediction and confidence| N
    N --> FE
    FE --> U
```

## API Reference

### Predict a message

**Endpoint:** `POST /api/predict`

**Request body:**

```json
{
  "message": "Congratulations! You have won a free prize."
}
```

**Example response:**

```json
{
  "message": "Congratulations! You have won a free prize.",
  "prediction": "spam",
  "is_spam": true,
  "confidence": 98.5
}
```

The response above is an illustrative example, not a guaranteed output. The actual prediction and confidence depend on the trained model and input message.

### Health / welcome endpoint

**Endpoint:** `GET /`

Returns a message indicating that the API is running.

Interactive API documentation is available at http://localhost:8000/docs when the backend is running.

## Retrain the Model

Docker Compose runs the frontend and API; it does **not** train the machine-learning model automatically. To train the model again after changing the dataset, run the training script from the repository root.

### 1. Create and activate a virtual environment

```bash
python -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell, activate it with:

```powershell
.venv\Scripts\Activate.ps1
```

### 2. Install the training dependencies

```bash
pip install pandas scikit-learn joblib
```

### 3. Run training

```bash
python train.py
```

The script prints the dataset distribution, split sizes, evaluation metrics, and saves the trained pipeline to `backend/models/spam_detector.joblib`.

### 4. Restart the application

```bash
docker compose up --build -d
```

The backend loads the model from `backend/models`. The Compose volume mount makes that host directory available inside the backend container.

## Docker Services

The `docker-compose.yml` file defines two services:

| Service | Purpose | Port |
|---|---|---|
| `frontend` | Serves the built React application through Nginx and proxies `/api/` requests to the backend | `3000:80` |
| `backend` | Runs the FastAPI application and loads the trained model | `8000:8000` |

The frontend waits for the backend health check before starting. Both services use a restart policy of `unless-stopped`.

## Notes

- The Docker setup is the recommended way to run the complete application.
- The model file must exist at `backend/models/spam_detector.joblib` before the backend starts.
- The confidence value is the model's predicted class probability; it should not be interpreted as a guarantee that a message is or is not spam.
- The dataset and model quality affect the reliability of predictions.

## Author

**Amine Cheffak**

GitHub: [AmineCheffak](https://github.com/AmineCheffak)

---

If you find this project useful, feel free to explore the repository and try the application.
