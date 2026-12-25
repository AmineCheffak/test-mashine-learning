# SpamShield AI — Spam Detection System

SpamShield AI is a full-stack machine-learning application that classifies text messages as **Spam** or **Ham (legitimate)**. It combines a scikit-learn text-classification pipeline, a FastAPI REST API, and a React + TypeScript interface. Docker Compose runs the application as two services: a frontend web server and a backend API.

## Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [System Architecture](#system-architecture)
- [Machine-Learning Workflow](#machine-learning-workflow)
- [Prediction Request Flow](#prediction-request-flow)
- [Frontend Component Structure](#frontend-component-structure)
- [Docker Deployment Architecture](#docker-deployment-architecture)
- [Run with Docker](#run-with-docker)
- [API Reference](#api-reference)
- [Model Training and Evaluation](#model-training-and-evaluation)
- [Retrain the Model](#retrain-the-model)
- [Implementation Notes](#implementation-notes)

## Project Overview

The application allows a user to paste a message into a web interface and submit it for classification. The backend passes the raw text to a saved scikit-learn pipeline and returns:

- `prediction`: either `spam` or `ham`.
- `is_spam`: a boolean indicating whether the predicted class is spam.
- `confidence`: the predicted class probability expressed as a percentage.
- `message`: the submitted message after trimming surrounding whitespace.

The frontend displays the classification, confidence score, and analyzed message.

## Technology Stack

| Layer | Technologies | Responsibility |
|---|---|---|
| Dataset processing | Python, pandas | Load and clean labeled messages |
| Machine learning | scikit-learn | TF-IDF feature extraction and Naive Bayes classification |
| Model persistence | Joblib | Save and load the fitted ML pipeline |
| Backend API | FastAPI, Pydantic, Uvicorn | Validate requests and serve predictions |
| Frontend | React 19, TypeScript | Build the interactive user interface |
| Styling and icons | Tailwind CSS v4, lucide-react | Styling and interface icons |
| Frontend build | Vite | Compile and bundle the frontend |
| Web server / proxy | Nginx | Serve frontend assets and forward API requests |
| Deployment | Docker, Docker Compose | Build and run the frontend and backend containers |

## Repository Structure

```text
test-mashine-learning/
├── backend/
│   ├── main.py                       # FastAPI application and prediction endpoint
│   ├── requirements.txt              # Python runtime dependencies
│   ├── Dockerfile                    # Backend container image
│   └── models/
│       └── spam_detector.joblib      # Saved TF-IDF + Naive Bayes pipeline
│
├── dataset/
│   └── spam_messages_dataset.csv     # Labeled message dataset
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx                   # Main application state and API request
│   │   ├── main.tsx                  # React entry point
│   │   ├── index.css                 # Global styles and Tailwind import
│   │   ├── components/
│   │   │   ├── Background.tsx        # Decorative background
│   │   │   ├── Header.tsx            # Application header
│   │   │   ├── Hero.tsx              # Introductory section
│   │   │   ├── MessageForm.tsx       # Message input and example messages
│   │   │   ├── ResultCard.tsx        # Prediction, confidence, and errors
│   │   │   └── Footer.tsx            # Application footer
│   │   ├── types/
│   │   │   └── prediction.ts         # TypeScript prediction response type
│   │   └── assets/                   # Frontend image and template assets
│   ├── public/                       # Public static assets
│   ├── Dockerfile                    # Multi-stage frontend image
│   ├── nginx.conf                    # Static hosting and API reverse proxy
│   ├── package.json                  # Frontend dependencies and scripts
│   ├── package-lock.json
│   └── vite.config.ts                # Vite configuration
│
├── train.py                          # Dataset preparation, training, evaluation, saving
├── docker-compose.yml                # Frontend and backend services
└── README.md
```

## System Architecture

The system has two main runtime services. Nginx serves the compiled React application to the browser. When the browser sends a request to `/api/predict`, Nginx forwards it to the FastAPI backend using Docker Compose's internal service DNS name `backend`.

The training script is a separate, offline step. It creates the model artifact that the backend loads when it starts.

```mermaid
flowchart TB
    subgraph Training["Offline model training"]
        CSV["Labeled CSV dataset"] --> CLEAN["Data cleaning"]
        CLEAN --> SPLIT["80% train / 20% test"]
        SPLIT --> TFIDF["TF-IDF vectorizer"]
        TFIDF --> NB["Multinomial Naive Bayes"]
        NB --> EVAL["Evaluation metrics"]
        NB --> SAVE["Joblib model artifact"]
    end

    subgraph Runtime["Application runtime"]
        USER["User's browser"] --> NGINX["Nginx web server"]
        NGINX --> REACT["React application"]
        REACT -->|"POST /api/predict"| NGINX
        NGINX -->|"Proxy to backend:8000"| API["FastAPI"]
        API --> PIPELINE["Loaded ML pipeline"]
        SAVE -. "model file" .-> PIPELINE
        PIPELINE --> API
        API -->|"JSON prediction"| NGINX
        NGINX --> REACT
        REACT --> USER
    end
```

## Machine-Learning Workflow

This project uses **supervised learning** for **binary text classification**. The model learns from examples whose labels are already known: `spam` and `ham`.

### 1. Load the dataset

The training script reads:

`dataset/spam_messages_dataset.csv`

The source columns are named `v1` and `v2`. The script renames them to `label` and `message`. It also removes unnamed CSV columns.

### 2. Clean and prepare the data

The script performs the following operations:

1. Removes unnecessary columns whose names start with `Unnamed`.
2. Renames `v1` to `label` and `v2` to `message`.
3. Removes rows with missing messages or labels.
4. Removes duplicate messages.
5. Converts messages to strings.
6. trims whitespace from labels and converts labels to lowercase.

### 3. Split the dataset

The data is divided into:

- **80% training set** — used to fit the model.
- **20% testing set** — used to evaluate the model on held-out examples.

The code uses `random_state=42` to make the split reproducible and `stratify=y` to preserve the class proportions in both sets.

### 4. Convert text into numerical features with TF-IDF

Text must be represented numerically before it can be processed by the classifier. The project uses `TfidfVectorizer`.

Configured parameters:

| Parameter | Value | Meaning |
|---|---|---|
| `lowercase` | `True` | Converts text to lowercase |
| `stop_words` | `"english"` | Removes common English stop words |
| `ngram_range` | `(1, 2)` | Uses single words and pairs of consecutive words |

TF-IDF gives greater importance to terms that are informative in a document while reducing the influence of terms that occur frequently across documents.

### 5. Classify with Multinomial Naive Bayes

The classifier is:

`MultinomialNB(alpha=0.5)`

Multinomial Naive Bayes is a probabilistic classification algorithm commonly used for text data. The vectorizer and classifier are combined in one scikit-learn `Pipeline`:

```python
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
```

The pipeline is fitted on the training messages and labels. Keeping vectorization and classification together ensures that the same fitted text transformation is applied during inference.

### 6. Evaluate the model

The script predicts labels for the test set and prints:

- **Accuracy** — the proportion of all test examples classified correctly.
- **Precision** — among messages predicted as a class, the proportion that truly belongs to that class.
- **Recall** — among messages that truly belong to a class, the proportion correctly identified.
- **F1-score** — the harmonic mean of precision and recall.
- **Confusion matrix** — counts of correct and incorrect predictions for each class.

The actual metric values are produced by running `python train.py`. They are not hard-coded in this documentation.

### 7. Save the trained pipeline

The fitted pipeline is saved to:

`backend/models/spam_detector.joblib`

Joblib serializes both the fitted TF-IDF vectorizer and the Naive Bayes classifier. The API can therefore accept raw text without requiring the frontend to perform text preprocessing.

### Training workflow diagram

```mermaid
flowchart TD
    A["spam_messages_dataset.csv"] --> B["Read CSV with pandas"]
    B --> C["Remove unnamed columns"]
    C --> D["Rename v1/v2 to label/message"]
    D --> E["Drop missing and duplicate rows"]
    E --> F["Prepare X = messages, y = labels"]
    F --> G["Stratified train/test split"]
    G --> H["Training data"]
    G --> I["Testing data"]
    H --> J["Fit TF-IDF + Naive Bayes pipeline"]
    J --> K["Predict testing data"]
    I --> K
    K --> L["Accuracy, precision, recall, F1, confusion matrix"]
    J --> M["Save pipeline with Joblib"]
    M --> N["backend/models/spam_detector.joblib"]
```

## Prediction Request Flow

The frontend sends a JSON request to the same-origin path `/api/predict`. In the Docker deployment, Nginx forwards that request to FastAPI. The backend validates the input with Pydantic, calls `model.predict()` and `model.predict_proba()`, and returns a JSON response.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as React UI
    participant Nginx
    participant API as FastAPI
    participant Model as Loaded ML Pipeline

    User->>Browser: Enter a message
    User->>Browser: Click Analyze Message
    Browser->>Nginx: POST /api/predict with JSON
    Nginx->>API: Forward request to backend:8000
    API->>API: Validate message (1–5000 characters)
    API->>API: Trim surrounding whitespace
    API->>Model: predict([message])
    Model-->>API: spam or ham
    API->>Model: predict_proba([message])
    Model-->>API: Class probabilities
    API->>API: Select probability for predicted class
    API-->>Nginx: JSON prediction response
    Nginx-->>Browser: HTTP response
    Browser-->>User: Show class and confidence
```

## Frontend Component Structure

The React application keeps the message, loading state, error, and prediction result in `App.tsx`. It passes values and callbacks to smaller presentation components.

```mermaid
flowchart TD
    MAIN["main.tsx"] --> APP["App.tsx"]
    APP --> BG["Background.tsx"]
    APP --> HEADER["Header.tsx"]
    APP --> HERO["Hero.tsx"]
    APP --> FORM["MessageForm.tsx"]
    APP --> RESULT["ResultCard.tsx"]
    APP --> FOOTER["Footer.tsx"]
    FORM -->|"message and submit callback"| APP
    APP -->|"prediction, loading, error"| RESULT
    APP --> TYPES["types/prediction.ts"]
    APP --> API["POST /api/predict"]
```

### Main frontend responsibilities

| Component | Responsibility |
|---|---|
| `App.tsx` | Stores application state, calls the API, handles success and errors |
| `MessageForm.tsx` | Accepts text, enforces a 5,000-character UI limit, offers sample messages |
| `ResultCard.tsx` | Displays loading, error, empty, and prediction states |
| `Header.tsx` | Displays the SpamShield brand and status indicator |
| `Hero.tsx` | Displays the main introduction |
| `Background.tsx` | Renders decorative Lucide icons |
| `Footer.tsx` | Displays technology credits |
| `prediction.ts` | Defines the TypeScript response shape |

## Docker Deployment Architecture

The Compose configuration defines two services:

- **frontend**: builds the React application with Node.js, then copies the production build into an Nginx image. Nginx listens on container port 80 and is published on host port 3000.
- **backend**: builds a Python image, installs the API dependencies, and runs Uvicorn on container port 8000. The trained model directory is mounted from the host.

The frontend Nginx configuration forwards `/api/` requests to `http://backend:8000`. The name `backend` is resolved through Docker Compose's internal network; it is not the browser's localhost address.

```mermaid
flowchart TB
    CLIENT["Browser / User"]
    subgraph HOST["Host machine"]
        P3000["localhost:3000"]
        P8000["localhost:8000"]
        MODELFILE["./backend/models"]
    end

    subgraph COMPOSE["Docker Compose network"]
        subgraph FRONT["frontend container"]
            NGINX["Nginx :80"]
            STATIC["React production files"]
            NGINX --> STATIC
        end

        subgraph BACK["backend container"]
            UVICORN["Uvicorn :8000"]
            FASTAPI["FastAPI application"]
            LOADED["spam_detector.joblib"]
            UVICORN --> FASTAPI
            FASTAPI --> LOADED
        end
    end

    CLIENT --> P3000 --> NGINX
    NGINX -->|" /api/* proxy "| UVICORN
    P8000 --> UVICORN
    MODELFILE -. "bind mount" .-> LOADED
```

### Docker configuration details

| Setting | Configuration | Purpose |
|---|---|---|
| Frontend port mapping | `3000:80` | Open the UI at `http://localhost:3000` |
| Backend port mapping | `8000:8000` | Expose the API at `http://localhost:8000` |
| Model volume | `./backend/models:/app/models` | Makes the host model directory available to the backend container |
| Startup dependency | Frontend waits for backend health | Avoids starting the frontend service before the backend passes its health check |
| Restart policy | `unless-stopped` | Restarts a stopped service unless it was explicitly stopped |
| Frontend build | Node build stage + Nginx runtime stage | Keeps Node build tooling out of the final web-server image |

## Run with Docker

### Prerequisites

- Docker Engine
- Docker Compose plugin

Verify the installation:

```bash
docker --version
docker compose version
```

### 1. Clone the repository

```bash
git clone https://github.com/AmineCheffak/test-mashine-learning.git
cd test-mashine-learning
```

### 2. Build and start both services

```bash
docker compose up --build -d
```

This builds the frontend and backend images and starts the containers in the background. It does **not** train the model. The existing model file must be present before the backend starts.

### 3. Check service status

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### 4. Open the application

| Service | Address |
|---|---|
| SpamShield web interface | http://localhost:3000 |
| FastAPI root endpoint | http://localhost:8000/ |
| Swagger API documentation | http://localhost:8000/docs |

### 5. Stop the services

```bash
docker compose down
```

This stops and removes the Compose containers and network. It does not remove the source code or the model file in the project directory.

## API Reference

### `GET /` — API welcome endpoint

Returns a JSON message indicating that the API is running.

### `POST /api/predict` — Classify a message

Request body:

```json
{
  "message": "Congratulations! You have won a free prize."
}
```

Example response (illustrative only):

```json
{
  "message": "Congratulations! You have won a free prize.",
  "prediction": "spam",
  "is_spam": true,
  "confidence": 98.5
}
```

The prediction and confidence shown above are examples, not measured results from the repository's model.

### Request validation

The Pydantic request model requires a string with a length from 1 to 5,000 characters. The endpoint also trims surrounding whitespace and rejects a message that becomes empty after trimming.

### Response fields

| Field | Type | Description |
|---|---|---|
| `message` | string | Trimmed input message |
| `prediction` | string | Predicted class: `spam` or `ham` |
| `is_spam` | boolean | `true` when the predicted class is spam |
| `confidence` | number | Predicted class probability as a percentage |

OpenAPI / Swagger documentation is available at `http://localhost:8000/docs` when the backend is running.

## Model Training and Evaluation

The training code is located in the repository root:

`train.py`

The model is trained separately from the Docker runtime. The backend does not retrain the model on startup; it loads the saved Joblib artifact from `backend/models/spam_detector.joblib`.

## Retrain the Model

Run these commands from the repository root.

### 1. Create and activate a virtual environment

Linux / macOS:

```bash
python -m venv .venv
source .venv/bin/activate
```

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### 2. Install training dependencies

```bash
pip install pandas scikit-learn joblib
```

### 3. Run the training script

```bash
python train.py
```

The script prints the dataset distribution, train/test sizes, evaluation metrics, and confusion matrix. It writes the fitted model to:

`backend/models/spam_detector.joblib`

### 4. Restart the Docker application

```bash
docker compose up --build -d
```

The backend's bind mount maps the host `backend/models` directory to `/app/models` inside the container, so the API reads the model from that directory.

## Implementation Notes

These notes describe the current repository implementation:

- The model is a supervised binary text classifier trained with English stop-word removal. Its performance on other languages or domains has not been established.
- The confidence value is the model's predicted class probability. It is not a guarantee and is not necessarily a calibrated measure of real-world correctness.
- The Docker Compose setup contains two runtime services. Model training is performed separately by running `train.py`.
- The frontend uses a relative `/api/predict` URL. In the Docker deployment, Nginx proxies this path to FastAPI.
- The current Vite configuration does not define a development proxy. If running the frontend with `npm run dev` instead of Docker, configure a Vite proxy for `/api` to `http://localhost:8000`, or the browser request will be sent to the Vite server rather than FastAPI.
- The backend loads the Joblib model during application import. Ensure the model file exists before starting the API.
- The repository currently contains a compiled Python cache file under `backend/__pycache__`. Such generated files are normally excluded from source control.

## Author

**Amine Cheffak**

GitHub: [AmineCheffak](https://github.com/AmineCheffak)

---

Built with Python, scikit-learn, FastAPI, React, TypeScript, and Docker.
