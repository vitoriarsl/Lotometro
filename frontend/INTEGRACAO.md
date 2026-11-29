# Lotômetro — integração com FastAPI

## Configuração

Defina `VITE_LOTOMETRO_API_URL` com o endereço público da API (base, como `https://sua-api.example`, ou o endpoint completo `.../analyze`). Variáveis `VITE_` são públicas: nunca coloque chaves privadas nelas. Sem a variável, nada é enviado e nenhum resultado é exibido.

## Requisição — `POST /analyze` (multipart/form-data)

| Campo | Tipo |
| --- | --- |
| `image_file` | JPEG, PNG ou WebP, não vazio, até 10 MB |
| `capacity` | Inteiro de 1 a 100.000 |
| `establishment_type` | `restaurante`, `academia`, `hospital`, `banco`, `bar`, `evento`, `terminal` ou `outro` |

Nome, endereço, bairro e cidade ficam apenas na interface (metadados para o futuro cadastro) e **não** são enviados. Tempo limite: 60 s. Erros HTTP mostram o `detail` da FastAPI quando disponível.

## Resposta esperada (HTTP 200, JSON)

`people_count`, `capacity`, `occupancy_percentage` (pode passar de 100), `occupancy_category` (`Baixa` | `Moderada` | `Alta`, definida pela API), `remaining_capacity_estimate` (≥ 0), `establishment_type`, `detections` (lista), `annotated_image_base64`, `image_width`, `image_height`, `model`, `notice`. A imagem Base64 é exibida diretamente; nenhuma detecção é refeita no navegador.

## Requisitos da futura API

- Permitir CORS apenas para as origens autorizadas da interface e aceitar POST multipart.
- Validar **novamente no servidor** todos os dados, conteúdo real do arquivo, formatos, dimensões e tamanho; a validação no navegador não é uma barreira de segurança.
- Aplicar limites de uso e processamento, além de uma política própria de privacidade e retenção. A interface não salva imagens, mas as envia ao serviço quando configurado.
- Retornar somente resultados efetivamente calculados. Usar códigos HTTP apropriados para erros.
- Disponibilizar a fotografia processada em uma URL acessível ao navegador, preferencialmente HTTPS. Páginas HTTPS não podem consumir recursos HTTP.

## Organização

- `src/features/analysis/validation.ts`: regras de entrada e schema de resposta Zod.
- `types.ts`: tipos do contrato, derivados dos schemas.
- `api.ts`: validação antes da chamada, envio, tempo limite e erros.
- `analysis-form.tsx`: formulário e seleção de fotografia.
- `results-view.tsx`: apresentação de resultados ou estado sem análise.
- `context.tsx`: resultado temporário em memória e descarte das URLs locais.
- `app-shell.tsx`: marca, navegação (Início, Registrar, Explorar, Mapa, Sobre) e rodapé.
- Explorar e Mapa são apenas páginas preparadas, sem dados, até existir persistência.

Testes: `bunx vitest run src/features/analysis/validation.test.ts src/features/analysis/api.test.ts src/test/app-routing.test.tsx`.
