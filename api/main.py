"""API do Lotômetro: detecção e contagem de pessoas com Faster R-CNN."""
from __future__ import annotations

import base64
import io
import os
import threading
from typing import Any
from enum import Enum

import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageDraw
from torchvision.models.detection import (
    FasterRCNN_ResNet50_FPN_V2_Weights,
    fasterrcnn_resnet50_fpn_v2,
)
from torchvision.ops import nms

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
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.5"))
MAX_DETECTIONS = int(os.getenv("MAX_DETECTIONS", "500"))
TILE_DIVISIONS = max(1, int(os.getenv("TILE_DIVISIONS", "1")))
TILE_OVERLAP = float(os.getenv("TILE_OVERLAP", "0.20"))
NMS_IOU_THRESHOLD = float(os.getenv("NMS_IOU_THRESHOLD", "0.5"))
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_MB", "10")) * 1024 * 1024

app = FastAPI(title=APP_TITLE, version="0.1.0", description="Estimativa de lotação por detecção de pessoas.")

allowed_origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173,http://192.168.3.41:8080").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

_model = None
_model_lock = threading.Lock()
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")


def get_model():
    """Carrega os pesos COCO oficiais uma única vez, sob demanda."""
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                weights = FasterRCNN_ResNet50_FPN_V2_Weights.DEFAULT
                model = fasterrcnn_resnet50_fpn_v2(
                    weights=weights,
                    min_size=800,
                    max_size=1333,
                )
                model.eval().to(_device)
                _model = model
    return _model


def make_tiles(image: Image.Image, divisions: int, overlap: float):
    """Retorna (recorte, deslocamento_x, deslocamento_y)."""
    width, height = image.size
    if divisions <= 1:
        return [(image, 0, 0)]

    tiles = []
    # Divisões por eixo. A sobreposição amplia cada recorte sem perder o contexto.
    base_w = width / divisions
    base_h = height / divisions
    for row in range(divisions):
        for col in range(divisions):
            x0 = max(0, int(col * base_w - (base_w * overlap if col else 0)))
            y0 = max(0, int(row * base_h - (base_h * overlap if row else 0)))
            x1 = min(width, int((col + 1) * base_w + (base_w * overlap if col < divisions - 1 else 0)))
            y1 = min(height, int((row + 1) * base_h + (base_h * overlap if row < divisions - 1 else 0)))
            if x1 > x0 and y1 > y0:
                tiles.append((image.crop((x0, y0, x1, y1)), x0, y0))
    return tiles


def detect_people(image: Image.Image) -> list[dict[str, Any]]:
    model = get_model()
    all_boxes, all_scores = [], []
    tiles = make_tiles(image, TILE_DIVISIONS, TILE_OVERLAP)

    with torch.inference_mode():
        for tile, offset_x, offset_y in tiles:
            tensor = FasterRCNN_ResNet50_FPN_V2_Weights.DEFAULT.transforms()(tile).to(_device)
            prediction = model([tensor])[0]
            person_mask = prediction["labels"] == 1  # COCO: person
            score_mask = prediction["scores"] >= CONFIDENCE_THRESHOLD
            keep = person_mask & score_mask
            boxes = prediction["boxes"][keep].detach().cpu()
            scores = prediction["scores"][keep].detach().cpu()
            if boxes.numel():
                boxes[:, [0, 2]] += offset_x
                boxes[:, [1, 3]] += offset_y
                all_boxes.append(boxes)
                all_scores.append(scores)

    if not all_boxes:
        return []

    boxes = torch.cat(all_boxes)
    scores = torch.cat(all_scores)
    keep_indices = nms(boxes, scores, NMS_IOU_THRESHOLD)[:MAX_DETECTIONS]
    results = []
    for idx in keep_indices:
        box = [round(float(v), 2) for v in boxes[idx].tolist()]
        results.append({"box": box, "score": round(float(scores[idx]), 4)})
    return results


def pixelate_region(image: Image.Image, box: tuple[int, int, int, int]) -> None:
    x1, y1, x2, y2 = box
    head_bottom = y1 + max(1, int((y2 - y1) * 0.30))
    x1, y1 = max(0, x1), max(0, y1)
    x2, head_bottom = min(image.width, x2), min(image.height, head_bottom)
    if x2 <= x1 or head_bottom <= y1:
        return
    region = image.crop((x1, y1, x2, head_bottom))
    small = region.resize((max(1, region.width // 12), max(1, region.height // 12)), Image.Resampling.BILINEAR)
    pixelated = small.resize(region.size, Image.Resampling.NEAREST)
    image.paste(pixelated, (x1, y1))


def annotate_image(image: Image.Image, detections: list[dict[str, Any]]) -> str:
    annotated = image.copy().convert("RGB")
    # Pixeliza a região superior de cada caixa antes de desenhar os retângulos.
    for item in detections:
        x1, y1, x2, y2 = [int(round(v)) for v in item["box"]]
        pixelate_region(annotated, (x1, y1, x2, y2))
    draw = ImageDraw.Draw(annotated)
    for item in detections:
        x1, y1, x2, y2 = [int(round(v)) for v in item["box"]]
        draw.rectangle((x1, y1, x2, y2), outline=(35, 190, 130), width=max(2, annotated.width // 500))
        draw.text((x1 + 3, max(0, y1 - 16)), f"Pessoa {item['score']:.0%}", fill=(35, 190, 130), stroke_width=1, stroke_fill=(0, 0, 0))
    buffer = io.BytesIO()
    annotated.save(buffer, format="JPEG", quality=88, optimize=True)
    return base64.b64encode(buffer.getvalue()).decode("ascii")


def occupancy_category(percentage: float) -> str:
    if percentage < 40:
        return "Baixa"
    if percentage < 75:
        return "Moderada"
    return "Alta"


@app.get("/")
def root():
    return {"service": APP_TITLE, "status": "online", "docs": "/docs"}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": _model is not None,
        "device": str(_device),
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "tile_divisions": TILE_DIVISIONS,
    }


@app.post("/analyze")
async def analyze(
    image_file: UploadFile = File(..., description="Fotografia do ambiente"),
    capacity: int = Form(..., gt=0, le=100000),
    establishment_type: EstablishmentType = Form(EstablishmentType.outro),
):
    if image_file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Envie uma imagem JPEG, PNG ou WebP.")

    raw = await image_file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="O arquivo enviado está vazio.")
    if len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail=f"A imagem excede o limite de {MAX_IMAGE_BYTES // (1024 * 1024)} MB.")

    try:
        image = Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Não foi possível ler a imagem enviada.") from exc

    try:
        detections = detect_people(image)
    except Exception as exc:
        # Evita expor detalhes internos do modelo na resposta HTTP.
        raise HTTPException(status_code=500, detail=f"Falha durante a inferência: {type(exc).__name__}.") from exc

    people_count = len(detections)
    percentage = people_count / capacity * 100
    remaining = max(0, capacity - people_count)
    category = occupancy_category(percentage)
    annotated_b64 = annotate_image(image, detections)

    return {
        "people_count": people_count,
        "capacity": capacity,
        "occupancy_percentage": round(percentage, 1),
        "occupancy_category": category,
        "remaining_capacity_estimate": remaining,
        "establishment_type": establishment_type,
        "detections": detections,
        "annotated_image_base64": annotated_b64,
        "image_width": image.width,
        "image_height": image.height,
        "model": "Faster R-CNN ResNet-50 FPN v2 (COCO pretrained)",
        "confidence_threshold": CONFIDENCE_THRESHOLD,
        "device": str(_device),
        "notice": "Estimativa visual, sujeita a falhas por oclusão, distância, iluminação e densidade da cena. Não representa uma medição oficial de ocupação.",
    }
