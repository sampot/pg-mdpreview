# pg-mdpreview

**Markdown 預覽**：GitHub Flavored Markdown、Mermaid 圖、KaTeX 數學公式。純前端；渲染庫首次載入需網路（esm.sh／jsDelivr）。

也可當作 [Playgrounds（遊樂場）](https://samkuo.me/playgrounds/) 的 **Tool SAM**：匯入後，在工作沙盒開 `.md`，用「用沙盒開啟」掛上本小品即可預覽（經 `env.TOOL` 讀授權檔）。工具宣告在 `index.html` head（`sam:tool-kinds`／`sam:tool-globs`）。

## 一鍵開 SAM 小

**[一鍵開 SAM 小](https://samkuo.me/playgrounds/?open=sampot%2Fpg-mdpreview&name=Markdown%20%E9%A0%90%E8%A6%BD)**

```
https://samkuo.me/playgrounds/?open=sampot/pg-mdpreview&name=Markdown 預覽
```

掛成工具（需已有工作沙盒）：

```
https://samkuo.me/playgrounds/?open=sampot/pg-mdpreview&name=Markdown 預覽&as=tool
```

## 試玩（本機）

```bash
npx --yes serve .
```

本機 standalone 可貼上 Markdown 或看內建範例；`env.TOOL` 僅在遊樂場掛載為工具時可用。

## License

MIT
