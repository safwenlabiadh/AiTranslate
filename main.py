from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch

app = FastAPI()

# CORS (حل نهائي لمشكل fetch)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_NAME = "facebook/nllb-200-distilled-600M"

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)

# لغات NLLB
LANGS = {
    "tn": "arb_Arab",  # Tunisian dialect (تقريبي)
    "ar": "arb_Arab",  # Arabic standard
    "fr": "fra_Latn",
    "en": "eng_Latn",
}

class TranslateRequest(BaseModel):
    text: str
    source: str
    target: str

@app.post("/translate")
def translate(req: TranslateRequest):

    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Empty text")

    if req.source not in LANGS or req.target not in LANGS:
        raise HTTPException(status_code=400, detail="Language not supported")

    tokenizer.src_lang = LANGS[req.source]

    inputs = tokenizer(req.text, return_tensors="pt", truncation=True)

    with torch.no_grad():
        output = model.generate(
            **inputs,
            forced_bos_token_id=tokenizer.convert_tokens_to_ids(LANGS[req.target]),
            max_length=256
        )

    result = tokenizer.decode(output[0], skip_special_tokens=True)

    return {
        "translated": result
    }