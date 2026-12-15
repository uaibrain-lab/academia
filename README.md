# academia

Banco de dados do app **Ficha de Treino**. O app lê o arquivo [`ficha.json`](ficha.json) direto daqui, então **para mudar a ficha basta editar o arquivo e fazer commit**, sem novo deploy no Firebase.

## Como editar

1. Abra `ficha.json` no GitHub e clique no lápis (editar).
2. Faça a mudança e **aumente `"versao"` em 1**.
3. Commit na branch `main`.
4. O app atualiza sozinho ao abrir (pode levar até ~5 minutos por causa do cache do GitHub) ou em **Mais → Ficha → Atualizar agora**.

Antes do commit, se editar no computador, valide: `node validate.js`.

> O app confere o arquivo ao baixar. Se o JSON estiver quebrado ou faltar algo, ele ignora a versão nova e continua com a última boa, então um erro de vírgula não derruba o app.

## O que tem no arquivo

| Campo | Para que serve |
|---|---|
| `versao`, `atualizado` | Controle de versão (o app mostra em Mais → Ficha). |
| `aviso` | Texto opcional exibido em destaque na tela Hoje. Deixe `""` para esconder. |
| `nutricao` | Metas diárias (`kcal`, `prot`, `gord`, `carb`) e `dicas`. Se você editou as metas dentro do app, a sua edição prevalece naquele aparelho. |
| `guias` | Cartões de texto da aba Mais (regras do joelho, como progredir...). Cada um tem `titulo` e `itens`. |
| `ex` | Biblioteca de exercícios (ver abaixo). |
| `plans` | Os treinos de cada plano: `f1`, `f2`... |
| `phases` | As fases: qual plano usam, quantos dias, limite de séries. |
| `short` | Rótulo curto de cada treino (aparece na faixa da semana). |

### Exercício (`ex`)

```json
"supino_reto": {
  "yt": "pCPyqW60Wuk",
  "n": "Supino reto (barra ou halteres)",
  "inc": 2.5,
  "q": "supino reto execução correta",
  "c": ["dica 1", "dica 2"]
}
```

- `n` nome mostrado · `c` dicas de execução · `q` busca do YouTube
- `inc` quanto o app sugere subir a carga (kg) ao bater o topo das repetições
- `yt` (opcional) ID do vídeo do YouTube, os 11 caracteres depois de `v=`
- `img` (opcional) URL de imagem/GIF que você tenha direito de usar
- `t: true` (opcional) para exercícios por tempo (prancha, isometria): o app não sugere carga
- `knee: true` (opcional) marca exercícios sensíveis ao joelho

### Treino (`plans`)

```json
"sup_a": {
  "name": "Superior A",
  "focus": "Peito, costas, ombros e braços",
  "items": [
    ["supino_maq", 3, "8–12", 120],
    ["leg_press", 3, "10–12", 120, "Descida até ~90°, sem dor"]
  ]
}
```

Cada item é `[id do exercício, séries, "repetições", descanso em segundos, "observação" (opcional)]`.
O `id` precisa existir em `ex`.

### Fase (`phases`)

```json
"f2": {
  "label": "Fase 2 · Semanas 5–12",
  "short": "2",
  "plan": "f2",
  "cap": 0,
  "days": { "1": "sup_a", "2": "inf_a", "4": "sup_b", "5": "inf_b", "6": "bra" },
  "rir": "1–3",
  "desc": "Texto mostrado na tela Hoje."
}
```

- `plan`: qual conjunto de `plans` a fase usa
- `cap`: limite de séries por exercício (`0` = sem limite)
- `days`: dia da semana → treino (`0` = domingo ... `6` = sábado). Dia ausente = descanso
- `rir`: repetições na reserva recomendadas

## O que fica só no celular

Treinos registrados, cargas, medidas e hábitos ficam no aparelho (backup em Mais → Backup). Este repositório é **público**, por isso guarda apenas a ficha, nada pessoal.
