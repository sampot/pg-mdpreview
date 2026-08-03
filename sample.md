# Markdown 預覽

GitHub Flavored Markdown、**Mermaid**、與數學公式（KaTeX）。

## GFM

| 項目 | 說明 |
| --- | --- |
| 任務清單 | - [x] 打勾 |
| 刪除線 | ~~舊稿~~ |
| 自動連結 | https://samkuo.me/playgrounds/ |

```js
console.log("fenced code");
```

> 掛成工具後，可檢視工作沙盒裡的 `.md`。

## Mermaid

```mermaid
flowchart LR
  A[工作沙盒 .md] --> B[Markdown 預覽]
  B --> C[GFM / Mermaid / Math]
```

## 數學

行內：$E = mc^2$

區塊：

$$
\int_{-\infty}^{\infty} e^{-x^2} \, dx = \sqrt{\pi}
$$
