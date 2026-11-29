# API Python — Lotômetro (Faster R-CNN)

Primeira versão do serviço de inferência. A interface web pode continuar hospedada na Vercel e chamar esta API por HTTPS.

## O que a API faz

- Recebe uma fotografia em `POST /analyze` (JPEG, PNG ou WebP) e a capacidade do estabelecimento.
- Executa `fasterrcnn_resnet50_fpn_v2` com pesos oficiais pré-treinados no COCO.
- Considera somente a classe COCO `person` (id 1), com limiar padrão de confiança `0.5`.
- Aplica NMS global para reduzir caixas duplicadas, inclusive quando a inferência por recortes estiver ativada.
- Conta as detecções, calcula `pessoas / capacidade × 100` e classifica: Baixa (<40%), Moderada (40% a <75%) e Alta (>=75%).
- Retorna caixas, pontuações e uma imagem JPEG anotada em Base64, com a região superior de cada caixa pixelizada.

Os limites de 40% e 75% são faixas iniciais configuráveis no produto, não normas legais ou padrões oficiais de segurança.

## Executar localmente (Python 3.11 recomendado)

Na pasta `api/`, crie um ambiente virtual e instale as dependências:

```bash
python -m venv .venv
# Windows:
.venv\\Scripts\\activate
# Linux/macOS:
source .venv/bin/activate

python -m pip install --upgrade pip
python -m pip install torch==2.5.1 torchvision==0.20.1 --index-url https://download.pytorch.org/whl/cpu
python -m pip install fastapi==0.115.6 'uvicorn[standard]==0.34.0' python-multipart==0.0.20 Pillow==11.0.0
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Na primeira análise, o Torchvision baixa automaticamente os pesos COCO (aproximadamente 170 MB) e os mantém no cache do ambiente. É necessário acesso à internet nessa primeira execução. A inferência usa CUDA quando disponível; caso contrário, CPU.

Documentação interativa: http://127.0.0.1:8000/docs
Verificação: http://127.0.0.1:8000/health

## Testar com cURL

```bash
curl -X POST http://127.0.0.1:8000/analyze \\
  -F 'image_file=@foto.jpg' \\
  -F 'capacity=80' \\
  -F 'establishment_type=restaurante'
```

A resposta contém `people_count`, `occupancy_percentage`, `occupancy_category`, `detections` e `annotated_image_base64`.

## Ajustes por variáveis de ambiente

| Variável | Padrão | Efeito |
|---|---:|---|
| `CONFIDENCE_THRESHOLD` | `0.5` | Confiança mínima para aceitar uma pessoa |
| `MAX_DETECTIONS` | `500` | Limite máximo de caixas retornadas |
| `TILE_DIVISIONS` | `1` | 1 analisa a imagem inteira; 2 divide em 4 recortes; 3 em 9 |
| `TILE_OVERLAP` | `0.20` | Sobreposição entre recortes |
| `NMS_IOU_THRESHOLD` | `0.5` | Supressão de caixas duplicadas |
| `MAX_IMAGE_MB` | `10` | Tamanho máximo aceito no upload |
| `CORS_ORIGINS` | localhost | Origens web autorizadas, separadas por vírgula |

Aumentar `TILE_DIVISIONS` pode ajudar em cenas com pessoas pequenas, mas aumenta bastante o tempo de processamento. Comece com `1` e compare com imagens reais antes de alterar.

## Exemplo de integração JavaScript

```js
const form = new FormData();
form.append('image_file', arquivoDeImagem);
form.append('capacity', String(capacidade));
form.append('establishment_type', tipoEstabelecimento);

const response = await fetch('http://127.0.0.1:8000/analyze', {
  method: 'POST',
  body: form,
});
if (!response.ok) throw new Error((await response.json()).detail || 'Falha na análise');
const resultado = await response.json();
const imagemAnotada = `data:image/jpeg;base64,${resultado.annotated_image_base64}`;
```

Não defina manualmente o cabeçalho `Content-Type` ao enviar `FormData`: o navegador precisa incluir o boundary multipart.

## Observações antes de publicar

- Esta API ainda é uma primeira implementação local; não foi validada com imagens de referência do projeto.
- O número retornado é uma contagem de caixas detectadas, não uma contagem garantida de todas as pessoas presentes. Oclusões, multidões densas, pessoas pequenas, ângulos e iluminação podem causar erros.
- A pixelização é uma medida simples de redução de identificabilidade, não uma garantia de anonimização. A imagem é processada em memória e não é salva deliberadamente em disco por este código.
- O código foi preparado para teste local/Docker. Não se deve presumir que o pacote PyTorch completo caiba ou tenha bom desempenho em uma Vercel Function. A Vercel pode continuar servindo o frontend; a API deve ser publicada em um serviço Python compatível, após testar memória, cold start, tamanho do pacote e latência.
- Proteja o endpoint antes de uso público: limites de requisição, autenticação/controle de abuso, HTTPS, política de retenção e monitoramento.
