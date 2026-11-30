
"""API do Lotômetro: demonstração de estimativa de ocupação com dados simulados."""
from __future__ import annotations

import base64
import hashlib
import io
import os
import random
from enum import Enum

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageDraw, ImageFont

APP_TITLE = "Lotômetro API"

class EstablishmentType(str, Enum):
    restaurante = "restaurante"
    academia = "academia"
    hospital = "hospital"
    banco = "banco"
    bar = "bar"
    evento = "evento"
    terminal = "terminal"
    outro = "outro"


MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_MB", "10")) * 1024 * 1024

app = FastAPI(
    title=APP_TITLE,
    version="0.2.0",
    description="Demonstração de estimativa de lotação com dados simulados.",
)

allowed_origins = [
    x.strip()
    for x in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://localhost:5173,http://192.168.3.41:8080",
    ).split(",")
    if x.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def occupancy_category(percentage: float) -> str:
    if percentage < 40:
        return "Baixa"
    if percentage < 75:
        return "Moderada"
    return "Alta"


def simulate_people_count(
    image_bytes: bytes,
    capacity: int,
    establishment_type: EstablishmentType,
) -> int:
    """
    Gera uma quantidade fictícia e reproduzível.
    O resultado depende da imagem, capacidade e tipo de estabelecimento.
    Não realiza detecção de pessoas.
    """
    ranges = {
        EstablishmentType.restaurante: (0.15, 0.80),
        EstablishmentType.academia: (0.20, 0.85),
        EstablishmentType.hospital: (0.10, 0.65),
        EstablishmentType.banco: (0.05, 0.55),
        EstablishmentType.bar: (0.20, 0.90),
        EstablishmentType.evento: (0.25, 0.95),
        EstablishmentType.terminal: (0.15, 0.80),
        EstablishmentType.outro: (0.10, 0.75),
    }

    seed_material = (
        image_bytes
        + str(capacity).encode("utf-8")
        + establishment_type.value.encode("utf-8")
    )
    seed = int.from_bytes(hashlib.sha256(seed_material).digest()[:8], "big")
    generator = random.Random(seed)

    minimum, maximum = ranges[establishment_type]
    simulated_percentage = generator.uniform(minimum, maximum)

    return min(capacity, max(0, round(capacity * simulated_percentage)))


def annotate_simulation(image: Image.Image) -> str:
    """Devolve a imagem original com uma marcação explícita de simulação."""
    annotated = image.copy().convert("RGB")
    draw = ImageDraw.Draw(annotated)

    banner_height = max(36, min(64, annotated.height // 8))
    banner_height = min(banner_height, annotated.height)

    draw.rectangle(
        (0, 0, annotated.width, banner_height),
        fill=(150, 75, 0),
    )

    message = "SIMULACAO - DADOS FICTICIOS"
    font = ImageFont.load_default()

    draw.text(
        (10, max(5, (banner_height - 12) // 2)),
        message,
        fill=(255, 255, 255),
        font=font,
    )

    buffer = io.BytesIO()
    annotated.save(buffer, format="JPEG", quality=85, optimize=True)

    return base64.b64encode(buffer.getvalue()).decode("ascii")


@app.get("/")
def root():
    return {
        "service": APP_TITLE,
        "status": "online",
        "mode": "demo",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": False,
        "device": "cpu",
        "mode": "demo",
        "message": "API em modo de demonstração. Nenhum modelo de IA é carregado.",
    }


@app.post("/analyze")
async def analyze(
    image_file: UploadFile = File(..., description="Fotografia do ambiente"),
    capacity: int = Form(..., gt=0, le=100000),
    establishment_type: EstablishmentType = Form(EstablishmentType.outro),
):
    if image_file.content_type not in {
        "image/jpeg",
        "image/png",
        "image/webp",
    }:
        raise HTTPException(
            status_code=415,
            detail="Envie uma imagem JPEG, PNG ou WebP.",
        )

    raw = await image_file.read()

    if not raw:
        raise HTTPException(
            status_code=400,
            detail="O arquivo enviado está vazio.",
        )

    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=(
                f"A imagem excede o limite de "
                f"{MAX_IMAGE_BYTES // (1024 * 1024)} MB."
            ),
        )

    try:
        image = Image.open(io.BytesIO(raw)).convert("RGB")
        image.load()
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Não foi possível ler a imagem enviada.",
        ) from exc

    people_count = simulate_people_count(
        image_bytes=raw,
        capacity=capacity,
        establishment_type=establishment_type,
    )

    percentage = people_count / capacity * 100
    remaining = max(0, capacity - people_count)
    category = occupancy_category(percentage)

    annotated_b64 = annotate_simulation(image)

    return {
        "people_count": people_count,
        "capacity": capacity,
        "occupancy_percentage": round(percentage, 1),
        "occupancy_category": category,
        "remaining_capacity_estimate": remaining,
        "establishment_type": establishment_type.value,
        "detections": [],
        "annotated_image_base64": annotated_b64,
        "image_width": image.width,
        "image_height": image.height,
        "model": "Simulação demonstrativa (sem inferência de IA)",
        "confidence_threshold": 0.0,
        "device": "cpu",
        "notice": (
            "ATENÇÃO: resultado inteiramente simulado para fins de demonstração. "
            "A fotografia foi recebida, mas não houve detecção ou contagem real "
            "de pessoas por inteligência artificial. Os valores não representam "
            "a ocupação efetiva do ambiente."
        ),
    }
